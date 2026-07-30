from sqlalchemy.orm import sessionmaker
from app.database.mysql import engine
from app.config.setting import settings

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()