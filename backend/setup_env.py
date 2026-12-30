import bcrypt
import getpass
import secrets
from pathlib import Path


def main():
    env_path = Path(".env")
    mode = "x"
    if env_path.exists():
        confirmation = input(".env already exists. Overwrite it? [y/N]: ").strip().lower()
        if confirmation not in {"y", "yes"}:
            print("Existing .env was not changed.")
            return
        mode = "w"

    password = getpass.getpass("Choose a demo password: ").encode()
    contents = (
        "APP_ENV=development\n"
        f"JWT_SECRET={secrets.token_hex(32)}\n"
        "DEMO_EMAIL=admin@example.com\n"
        f"DEMO_PASSWORD_HASH='{bcrypt.hashpw(password, bcrypt.gensalt()).decode()}'\n"
    )
    with env_path.open(mode, encoding="utf-8") as env:
        env.write(contents)


if __name__ == "__main__":
    main()
