import os
from datetime import datetime, time, timedelta

from sqlalchemy import func, select

from models import SkillProgress, XPEvent

MAX_HEARTS = 5
HEART_REFILL_TIME = timedelta(minutes=30)


def now():
    # Set DAY_OFFSET=1 to pretend it is tomorrow (for testing streaks)
    return datetime.now() + timedelta(days=int(os.getenv("DAY_OFFSET", "0")))


def refresh_hearts(user):
    if user.hearts >= MAX_HEARTS:
        return
    gained = (now() - user.hearts_updated_at) // HEART_REFILL_TIME
    if gained > 0:
        user.hearts = min(MAX_HEARTS, user.hearts + gained)
        user.hearts_updated_at += gained * HEART_REFILL_TIME


def current_streak(user):
    yesterday = now().date() - timedelta(days=1)
    if user.last_active_date is None or user.last_active_date < yesterday:
        return 0  # a day was missed
    return user.streak


def total_xp(db, user_id, since=datetime.min):
    query = select(func.sum(XPEvent.amount)).where(
        XPEvent.user_id == user_id, XPEvent.created_at >= since
    )
    return db.scalar(query) or 0


def today_xp(db, user_id):
    return total_xp(db, user_id, datetime.combine(now().date(), time.min))

def progress_map(db, user_id):
    rows = db.query(SkillProgress).filter_by(user_id=user_id)
    return {row.skill_id: row.lessons_completed for row in rows}
