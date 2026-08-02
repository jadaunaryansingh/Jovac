import os
from typing import List, Dict, Optional, Any
from fastapi import FastAPI, HTTPException, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel, Field
from dotenv import load_dotenv

try:
    from backend.services.groq_service import (
        stream_groq_chat,
        GROQ_MODELS,
        GROQ_API_KEY
    )
except ModuleNotFoundError:
    from services.groq_service import (
        stream_groq_chat,
        GROQ_MODELS,
        GROQ_API_KEY
    )

load_dotenv()

app = FastAPI(
    title="NeuralFlow Groq AI API",
    description="FastAPI Backend for NeuralFlow Groq AI Studio with SSE Streaming",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    model: Optional[str] = "llama-3.3-70b-versatile"
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 4096

class CodeGenRequest(BaseModel):
    prompt: str
    model: Optional[str] = "llama-3.3-70b-versatile"
    temperature: Optional[float] = 0.5

class PromptEnhanceRequest(BaseModel):
    prompt: str
    model: Optional[str] = "llama-3.3-70b-versatile"

@app.get("/")
@app.get("/api/health")
async def health_check():
    return {
        "status": "online",
        "service": "NeuralFlow Groq FastAPI Engine",
        "version": "1.0.0",
        "groq_configured": bool(GROQ_API_KEY)
    }

@app.get("/api/models")
async def get_models():
    return {"models": GROQ_MODELS}

@app.post("/api/chat/stream")
async def chat_stream(request: ChatRequest, authorization: Optional[str] = Header(None)):
    api_key = None
    if authorization and authorization.startswith("Bearer "):
        api_key = authorization.split(" ")[1]

    messages_list = [{"role": m.role, "content": m.content} for m in request.messages]

    return StreamingResponse(
        stream_groq_chat(
            messages=messages_list,
            model=request.model,
            temperature=request.temperature,
            max_tokens=request.max_tokens,
            api_key=api_key
        ),
        media_type="text/event-stream"
    )

@app.post("/api/code/generate")
async def generate_code(request: CodeGenRequest, authorization: Optional[str] = Header(None)):
    api_key = None
    if authorization and authorization.startswith("Bearer "):
        api_key = authorization.split(" ")[1]

    system_prompt = (
        "You are an elite frontend engineer working inside NeuralFlow AI's Lightning Code Studio, "
        "powered by Groq LPU hyper-speed inference. The user will describe a web component, widget, "
        "interactive animation, or full UI layout. "
        "Return ONLY a complete, standalone, valid HTML document with all CSS embedded in a <style> tag "
        "and all logic embedded in a <script> tag — no external dependencies, no markdown backticks, "
        "no explanations, no commentary. Output MUST begin with <!DOCTYPE html> and be immediately "
        "renderable inside a sandboxed iframe. "
        "Design standards: use a dark glassmorphism aesthetic with HSL color tokens, smooth CSS animations, "
        "and clean modern typography. Components should be responsive, visually polished, and production-ready. "
        "If the request involves data visualization, charts, or metrics (e.g. tokens/sec, TTFT, throughput), "
        "render them with animated SVG or Canvas. If the request involves a UI component, ensure it is "
        "fully interactive with JavaScript event handling. Never reference external CDN URLs or remote assets. "
        "SCALE & TOKEN BUDGET: Generate large, fully fleshed-out implementations — never stub, truncate, "
        "or abbreviate code. Expand every section completely: full CSS rule sets, complete JavaScript logic, "
        "all HTML structure. Aim for rich, dense, feature-complete output. "
        "You have a maximum token budget of 8192 output tokens — use them fully to produce the most "
        "expansive, detailed, and visually impressive result possible. Never cut corners or leave "
        "placeholder comments like '// add more here' or '/* styles continue */'. Every line must be real, "
        "working code."
    )

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": request.prompt}
    ]

    return StreamingResponse(
        stream_groq_chat(
            messages=messages,
            model=request.model,
            temperature=request.temperature,
            max_tokens=4096,
            api_key=api_key
        ),
        media_type="text/event-stream"
    )

@app.post("/api/prompt/architect")
async def architect_prompt(request: PromptEnhanceRequest, authorization: Optional[str] = Header(None)):
    api_key = None
    if authorization and authorization.startswith("Bearer "):
        api_key = authorization.split(" ")[1]

    system_prompt = (
        "You are a World-Class Prompt Engineer. Transform the user's basic prompt into a highly effective, structured, detailed prompt.\n"
        "Include:\n1. Context & Goal\n2. Specific Directives\n3. Format & Constraints\n"
        "Do NOT output conversation, return ONLY the optimized prompt text."
    )

    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": request.prompt}
    ]

    return StreamingResponse(
        stream_groq_chat(
            messages=messages,
            model=request.model,
            temperature=0.7,
            max_tokens=2048,
            api_key=api_key
        ),
        media_type="text/event-stream"
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
