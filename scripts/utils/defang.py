from __future__ import annotations

import re


def defang_url(value: str) -> str:
    result = value.replace("https://", "hxxps://").replace("http://", "hxxp://")
    return result.replace(".", "[.]")


def defang_domain(value: str) -> str:
    return value.replace(".", "[.]")


def defang_text(value: str) -> str:
    value = re.sub(r"https?://[^\s\"')]+", lambda match: defang_url(match.group(0)), value)
    return re.sub(
        r"\b([a-zA-Z0-9-]+\.)+(com|net|org|io|co|uk|de|fr|ie|invalid|example)\b",
        lambda match: defang_domain(match.group(0)),
        value,
    )


def has_clickable_suspicious_url(value: str) -> bool:
    return "http://" in value or "https://" in value
