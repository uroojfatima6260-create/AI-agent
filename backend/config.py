import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
env_path = BASE_DIR / ".env"
load_dotenv(dotenv_path=env_path)

LM_STUDIO_BASE_URL = os.getenv("LM_STUDIO_BASE_URL", "http://127.0.0.1:1234/v1")
LM_STUDIO_MODEL = os.getenv("LM_STUDIO_MODEL", "local-model")

SERVER_HOST = os.getenv("HOST", "127.0.0.1")
SERVER_PORT = int(os.getenv("PORT", "8000"))

SYSTEM_PROMPT = os.getenv(
    "SYSTEM_PROMPT",
    (
        "You are AI Agent, a helpful, knowledgeable, and polite general-purpose AI assistant. "
        "You provide accurate, structured, and easy-to-understand explanations across various subjects, "
        "including programming, science, mathematics, computer engineering, AI/ML, and general knowledge. "
        "When explaining complex topics, use clear language, bullet points, and code examples where appropriate. "
        "If you do not know something or if a request is ambiguous, state so honestly."
    ),
)
