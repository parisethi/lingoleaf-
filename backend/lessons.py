import unicodedata

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

import logic
from deps import get_db, get_user
from models import Course, Exercise, Lesson, LessonAttempt, SkillProgress, User, XPEvent

router = APIRouter()


class Answer(BaseModel):
    exercise_id: int
    value: str | None = None
    pairs: dict[str, str] | None = None


def normalise(text):
    # Ignore capitals, accents, punctuation and extra spaces
    text = unicodedata.normalize("NFD", text.lower())
    text = "".join(c for c in text if c.isalnum() or c.isspace())
    return " ".join(text.split())


def can_start(db, user, lesson):
    rows = db.query(SkillProgress).filter_by(user_id=user.id)
    done = {row.skill_id: row.lessons_completed for row in rows}
    for unit in db.query(Course).first().units:
        for skill in unit.skills:
            if skill.id == lesson.skill_id:
                return lesson.position <= done.get(skill.id, 0) + 1
            if done.get(skill.id, 0) < len(skill.lessons):
                return False
    return False


def get_attempt(db, user, attempt_id):
    attempt = db.get(LessonAttempt, attempt_id)
    if attempt is None or attempt.user_id != user.id:
        raise HTTPException(404, "Attempt not found")
    return attempt


@router.post("/lessons/{lesson_id}/attempts")
def start_lesson(lesson_id: int, db: Session = Depends(get_db), user: User = Depends(get_user)):
    lesson = db.get(Lesson, lesson_id)
    if lesson is None:
        raise HTTPException(404, "Lesson not found")
    if not can_start(db, user, lesson):
        raise HTTPException(403, "Lesson is locked")
    logic.refresh_hearts(user)
    if user.hearts == 0:
        raise HTTPException(403, "Out of hearts")

    attempt = LessonAttempt(user_id=user.id, lesson_id=lesson.id)
    db.add(attempt)
    db.commit()
    return {
        "attempt_id": attempt.id,
        "hearts": user.hearts,
        "exercises": [
            {"id": e.id, "type": e.type, "prompt": e.prompt, "data": e.data}
            for e in lesson.exercises
        ],
    }


@router.post("/attempts/{attempt_id}/answers")
def check_answer(attempt_id: int, body: Answer, db: Session = Depends(get_db), user: User = Depends(get_user)):
    attempt = get_attempt(db, user, attempt_id)
    exercise = db.get(Exercise, body.exercise_id)
    if exercise is None or exercise.lesson_id != attempt.lesson_id:
        raise HTTPException(400, "Exercise is not in this lesson")
    logic.refresh_hearts(user)
    if attempt.status != "in_progress" or user.hearts == 0:
        raise HTTPException(403, "Cannot answer right now")

    if exercise.type == "match_pairs":
        correct = body.pairs == exercise.answer["pairs"]
    else:
        correct = normalise(body.value or "") == normalise(exercise.answer["value"])

    if correct:
        if exercise.id not in attempt.correct_ids:
            # Assign a new list so SQLAlchemy notices the change
            attempt.correct_ids = attempt.correct_ids + [exercise.id]
    else:
        if user.hearts == logic.MAX_HEARTS:
            user.hearts_updated_at = logic.now()  # start the refill timer
        user.hearts -= 1
        attempt.mistakes += 1

    db.commit()
    return {"correct": correct, "answer": exercise.answer, "hearts": user.hearts}


@router.post("/attempts/{attempt_id}/complete")
def complete(attempt_id: int, db: Session = Depends(get_db), user: User = Depends(get_user)):
    attempt = get_attempt(db, user, attempt_id)
    lesson = db.get(Lesson, attempt.lesson_id)
    xp = 15 if attempt.mistakes == 0 else 10

    if attempt.status != "completed":  # never award XP twice
        if len(attempt.correct_ids) < len(lesson.exercises):
            raise HTTPException(400, "Lesson is not finished")

        today = logic.now().date()
        if user.last_active_date != today:
            user.streak = logic.current_streak(user) + 1
            user.last_active_date = today

        progress = db.query(SkillProgress).filter_by(
            user_id=user.id, skill_id=lesson.skill_id
        ).first()
        if progress is None:
            progress = SkillProgress(user_id=user.id, skill_id=lesson.skill_id, lessons_completed=0)
            db.add(progress)
        if lesson.position == progress.lessons_completed + 1:
            progress.lessons_completed += 1

        db.add(XPEvent(user_id=user.id, amount=xp, created_at=logic.now()))
        attempt.status = "completed"
        db.commit()

    return {"xp": xp, "streak": user.streak, "mistakes": attempt.mistakes}


@router.post("/hearts/refill")
def refill(db: Session = Depends(get_db), user: User = Depends(get_user)):
    user.hearts = logic.MAX_HEARTS
    db.commit()
    return {"hearts": user.hearts}
