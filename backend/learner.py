from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

import logic
from deps import get_db, get_user
from models import Course, User

router = APIRouter()


@router.get("/me")
def me(db: Session = Depends(get_db), user: User = Depends(get_user)):
    logic.refresh_hearts(user)
    db.commit()
    return {
        "username": user.username,
        "hearts": user.hearts,
        "gems": user.gems,
        "streak": logic.current_streak(user),
        "total_xp": logic.total_xp(db, user.id),
        "today_xp": logic.today_xp(db, user.id),
        "daily_goal": user.daily_goal,
    }


@router.get("/path")
def path(db: Session = Depends(get_db), user: User = Depends(get_user)):
    progress = logic.progress_map(db, user.id)
    unlocked = True  # the first skill is always open
    units = []

    for unit in db.query(Course).first().units:
        skills = []
        for skill in unit.skills:
            done = progress.get(skill.id, 0)
            total = len(skill.lessons)

            if done >= total:
                status = "completed"
            elif unlocked:
                status = "available"
            else:
                status = "locked"

            next_lesson = skill.lessons[done % total]
            skills.append({
                "id": skill.id,
                "title": skill.title,
                "status": status,
                "done": done,
                "total": total,
                "lesson_id": None if status == "locked" else next_lesson.id,
            })
            unlocked = done >= total  # controls the next skill
        units.append({"id": unit.id, "title": unit.title, "skills": skills})

    return units
