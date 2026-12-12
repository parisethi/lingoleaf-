from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

import logic
from deps import get_db, get_user
from models import SkillProgress, User, XPEvent

router = APIRouter()


@router.get("/leaderboard")
def leaderboard(db: Session = Depends(get_db), user: User = Depends(get_user)):
    xp = func.coalesce(func.sum(XPEvent.amount), 0)
    query = (
        select(User.id, User.username, xp)
        .outerjoin(XPEvent, XPEvent.user_id == User.id)
        .group_by(User.id)
        .order_by(xp.desc())
    )
    return [{"username": name, "xp": total, "is_me": uid == user.id}
            for uid, name, total in db.execute(query)]


@router.get("/profile")
def profile(db: Session = Depends(get_db), user: User = Depends(get_user)):
    streak = logic.current_streak(user)
    xp = logic.total_xp(db, user.id)
    lessons = db.scalar(
        select(func.sum(SkillProgress.lessons_completed))
        .where(SkillProgress.user_id == user.id)
    ) or 0
    return {
        "username": user.username,
        "streak": streak,
        "total_xp": xp,
        "lessons": lessons,
        "achievements": [
            {"title": "First steps", "earned": lessons >= 1},
            {"title": "On fire: 3-day streak", "earned": streak >= 3},
            {"title": "Scholar: 100 XP", "earned": xp >= 100},
        ],
    }