
import sqlite3
from pathlib import Path


DB_PATH = Path(__file__).resolve().parent / "auth.db"

if not DB_PATH.exists():
    raise FileNotFoundError("Базу даних не знайдено")

connection = sqlite3.connect(DB_PATH)

try:
    cursor = connection.cursor()

    cursor.execute(
        "PRAGMA table_info(authorization_codes)"
    )

    columns = [
        column[1]
        for column in cursor.fetchall()
    ]

    if "scope" not in columns:
        cursor.execute("""
            ALTER TABLE authorization_codes
            ADD COLUMN scope VARCHAR(255)
            NOT NULL DEFAULT ''
        """)

        connection.commit()

        print("Migration completed successfully")
    else:
        print("Column scope already exists")

finally:
    connection.close()
