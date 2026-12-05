"""Safe CLI utility to create or promote an Administrator account without hardcoded passwords."""

import argparse
import getpass
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.security import hash_password
from app.database.init_db import init_db
from app.database.session import SessionLocal
from app.models.user import User


def main() -> None:
    parser = argparse.ArgumentParser(description="Create an ADMIT HUB Administrator account.")
    parser.add_argument("--name", default="System Administrator", help="Administrator full name")
    parser.add_argument("--email", required=True, help="Administrator email address")
    parser.add_argument(
        "--password",
        default=None,
        help="Administrator password (or set ADMIT_ADMIN_PASSWORD env var; prompts securely if omitted)",
    )
    args = parser.parse_args()

    password = args.password or os.environ.get("ADMIT_ADMIN_PASSWORD")
    if not password:
        password = getpass.getpass("Enter administrator password (min 8 chars): ")
        confirm = getpass.getpass("Confirm administrator password: ")
        if password != confirm:
            print("Error: Passwords do not match.")
            sys.exit(1)

    if len(password) < 8:
        print("Error: Password must be at least 8 characters.")
        sys.exit(1)

    init_db()
    db = SessionLocal()
    try:
        email = args.email.strip().lower()
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            existing.role = "admin"
            existing.password_hash = hash_password(password)
            existing.full_name = args.name.strip()
            existing.is_active = True
            db.commit()
            print(f"Updated existing user '{email}' to active administrator.")
        else:
            admin_user = User(
                full_name=args.name.strip(),
                email=email,
                password_hash=hash_password(password),
                role="admin",
                is_active=True,
            )
            db.add(admin_user)
            db.commit()
            print(f"Created administrator account '{email}'.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
