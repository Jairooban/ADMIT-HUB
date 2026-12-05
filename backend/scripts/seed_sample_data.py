"""Initialize database schema and seed sample colleges."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.utils.seed import seed_sample_colleges


def main() -> None:
    init_db()
    db = SessionLocal()
    try:
        count = seed_sample_colleges(db)
        print(f"Database initialized. Seeded {count} sample colleges.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
