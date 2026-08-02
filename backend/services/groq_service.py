import os
import json
import time
import httpx
from typing import List, Dict, Any, AsyncGenerator
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"

GROQ_MODELS = [
    {
        "id": "llama-3.3-70b-versatile",
        "name": "Llama 3.3 70B Versatile",
        "description": "Flagship open model for complex reasoning & code",
        "badge": "⚡ Ultra-Fast 70B",
        "speed": "~400 t/s",
        "contextWindow": 128000
    }
]

async def stream_groq_chat(
    messages: List[Dict[str, str]],
    model: str = "llama-3.3-70b-versatile",
    temperature: float = 0.7,
    max_tokens: int = 4096,
    api_key: str = None
) -> AsyncGenerator[str, None]:
    """
    Async generator that streams completion from Groq API as Server-Sent Events (SSE).
    """
    key = api_key or GROQ_API_KEY
    if not key:
        yield f"data: {json.dumps({'error': 'Missing Groq API Key'})}\n\n"
        return

    headers = {
        "Authorization": f"Bearer {key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
        "stream": True
    }

    start_time = time.perf_counter()
    first_token_time = None
    token_count = 0

    async with httpx.AsyncClient(timeout=60.0) as client:
        try:
            async with client.stream("POST", GROQ_API_URL, headers=headers, json=payload) as response:
                if response.status_code != 200:
                    err_text = await response.aread()
                    yield f"data: {json.dumps({'error': f'Groq Error ({response.status_code}): {err_text.decode()}'})}\n\n"
                    return

                async for line in response.aiter_lines():
                    if not line:
                        continue
                    line_str = line.strip()
                    if line_str == "data: [DONE]":
                        break
                    
                    if line_str.startswith("data: "):
                        try:
                            data = json.loads(line_str[6:])
                            delta = data.get("choices", [{}])[0].get("delta", {}).get("content", "")
                            if delta:
                                now = time.perf_counter()
                                if first_token_time is None:
                                    first_token_time = now

                                token_count += max(1, len(delta) // 4)
                                ttft = int((first_token_time - start_time) * 1000)
                                duration_sec = max(0.001, now - first_token_time)
                                tokens_per_sec = int(token_count / duration_sec)

                                chunk_payload = {
                                    "delta": delta,
                                    "metrics": {
                                        "tokensPerSec": tokens_per_sec,
                                        "ttft": ttft,
                                        "tokenCount": token_count,
                                        "totalTimeSec": f"{now - start_time:.2f}"
                                    }
                                }
                                yield f"data: {json.dumps(chunk_payload)}\n\n"
                        except Exception as e:
                            continue
        except Exception as err:
            yield f"data: {json.dumps({'error': str(err)})}\n\n"
