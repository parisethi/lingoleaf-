from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

engine = create_engine(
    "sqlite:///./lingoleaf.db", connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(bind=engine)


# SQLite ignores foreign keys unless we switch them on
@event.listens_for(engine, "connect")
def enable_foreign_keys(connection, record):
    connection.execute("PRAGMA foreign_keys=ON")


class Base(DeclarativeBase):
    pass