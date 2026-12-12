from database import Base, SessionLocal, engine
from models import User
from seed import seed

Base.metadata.create_all(engine)

with SessionLocal() as db:
    empty = db.query(User).first() is None

if empty:
    seed()