import os
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import logic
from deps import get_db, get_user
from lessons import router
from models import Course, SkillProgress, User
from social import router as social_router
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
        allow_origins=["http://localhost:3000", os.getenv("FRONTEND_URL", "http://localhost:3000")],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router)
app.include_router(social_router)
@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/me")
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


@app.get("/path")
def path(db: Session = Depends(get_db), user: User = Depends(get_user)):
    rows = db.query(SkillProgress).filter_by(user_id=user.id)
    progress = {row.skill_id: row.lessons_completed for row in rows}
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