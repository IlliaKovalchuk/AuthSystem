
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Адреса нашої бази даних
DATABASE_URL = "sqlite:///./auth.db"

# Створюємо підключення до бази даних
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

# Створюємо фабрику сесій
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Базовий клас для моделей таблиць
Base = declarative_base()


# Функція для отримання сесії бази даних
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
