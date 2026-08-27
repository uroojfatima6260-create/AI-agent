from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

import backend.config as config
from backend.agent import AIAgent

app = FastAPI(
    title="AI Agent API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

agent = AIAgent(
    base_url=config.LM_STUDIO_BASE_URL,
    model=config.LM_STUDIO_MODEL,
)

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"


class ChatRequest(BaseModel):
    message: str = Field(..., description="User message to send to the AI Agent")


class ChatResponse(BaseModel):
    response: str = Field(..., description="AI Agent response text")


class HealthResponse(BaseModel):
    status: str
    model: str
    base_url: str


@app.get("/api/health", response_model=HealthResponse)
async def health_check():
    return HealthResponse(
        status="ok",
        model=config.LM_STUDIO_MODEL,
        base_url=config.LM_STUDIO_BASE_URL,
    )


@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(payload: ChatRequest):
    if not payload.message or not payload.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    try:
        reply = agent.ask(payload.message)
        return ChatResponse(response=reply)
    except Exception:
        return ChatResponse(
            response="⚠️ Server error processing your request. Please ensure LM Studio is running."
        )


@app.post("/api/clear")
async def clear_chat():
    agent.clear_memory()
    return {"status": "ok", "message": "Conversation memory cleared."}


if FRONTEND_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static")

    @app.get("/")
    async def serve_index():
        return FileResponse(FRONTEND_DIR / "index.html")

    @app.get("/style.css")
    async def serve_css():
        return FileResponse(FRONTEND_DIR / "style.css")

    @app.get("/script.js")
    async def serve_js():
        return FileResponse(FRONTEND_DIR / "script.js")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "backend.main:app",
        host=config.SERVER_HOST,
        port=config.SERVER_PORT,
        reload=True,
    )
