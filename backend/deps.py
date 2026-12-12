from fastapi import Depends
from sqlalchemy.orm import Session

from database import SessionLocal
from models import User


def get_db():
    with SessionLocal() as db:
        yield db


def get_user(db: Session = Depends(get_db)):
    # Login is mocked: everyone is the same learner
    return db.query(User).filter_by(username="learner").one()