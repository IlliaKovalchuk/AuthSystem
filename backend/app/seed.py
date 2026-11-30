
from app.database import SessionLocal
from app.models import OAuthClient


def seed_clients():
    db = SessionLocal()

    clients = [
        {
            "client_id": "student-journal",
            "name": "Student Journal",
            "redirect_uri": "http://localhost:5173/callback"
        },
        {
            "client_id": "task-manager",
            "name": "Task Manager",
            "redirect_uri": "http://localhost:5174/callback"
        }
    ]

    try:
        for client in clients:
            existing_client = db.query(OAuthClient).filter(
                OAuthClient.client_id == client["client_id"]
            ).first()

            if existing_client is None:
                new_client = OAuthClient(**client)
                db.add(new_client)

        db.commit()

    except Exception:
        db.rollback()
        raise

    finally:
        db.close()
