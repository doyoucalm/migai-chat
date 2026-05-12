import os
import requests

BASE = os.getenv("API_BASE", "http://localhost:3001")
TIMEOUT = 15


def api_health() -> dict:
    try:
        r = requests.get(f"{BASE}/health", timeout=3)
        return r.json() if r.ok else {"status": "down"}
    except Exception:
        return {"status": "down"}


def get_messages() -> list:
    try:
        r = requests.get(f"{BASE}/messages", timeout=TIMEOUT)
        return r.json() if r.ok else []
    except Exception:
        return []


def send_message(to: str, text: str) -> dict:
    r = requests.post(f"{BASE}/messages/send", json={"to": to, "text": text}, timeout=TIMEOUT)
    return r.json()


def list_tools() -> list:
    try:
        r = requests.get(f"{BASE}/tools", timeout=TIMEOUT)
        return r.json() if r.ok else []
    except Exception:
        return []


def execute_tool(tool_id: str, params: dict) -> dict:
    r = requests.post(
        f"{BASE}/tools/{tool_id}/execute",
        json={"params": params},
        timeout=TIMEOUT,
    )
    return r.json()
