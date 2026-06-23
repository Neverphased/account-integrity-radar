from __future__ import annotations

import os
from pathlib import Path

from utils.paths import PROJECT_ROOT


def load_env_files() -> None:
    for filename in (".env.local", ".env"):
        path = PROJECT_ROOT / filename
        if not path.exists():
            continue
        for raw_line in path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def get_env(name: str) -> str | None:
    load_env_files()
    value = os.environ.get(name, "").strip()
    return value or None


def is_configured(name: str) -> bool:
    return get_env(name) is not None


def secret_status(name: str) -> dict[str, int | bool | str]:
    value = get_env(name)
    return {
        "name": name,
        "configured": bool(value),
        "length": len(value) if value else 0,
    }
