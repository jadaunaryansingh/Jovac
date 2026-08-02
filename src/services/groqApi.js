const DEFAULT_API_KEY = import.meta.env.VITE_GROQ_API_KEY || '';
const FASTAPI_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const GROQ_MODELS = [
  {
    id: 'llama-3.3-70b-versatile',
    name: 'Llama 3.3 70B Versatile',
    description: 'Flagship open model for complex reasoning & code',
    badge: '⚡ Ultra-Fast 70B',
    speed: '~400 t/s',
    contextWindow: 128000
  }
];

export function getApiKey() {
  return localStorage.getItem('groq_api_key') || DEFAULT_API_KEY;
}

export function saveApiKey(key) {
  localStorage.setItem('groq_api_key', key.trim());
}

/**
 * Stream completion via FastAPI Python Backend with fallback to direct Groq API
 */
export async function streamGroqCompletion({
  messages,
  model = 'llama-3.3-70b-versatile',
  temperature = 0.7,
  maxTokens = 4096,
  onChunk,
  onComplete,
  onError,
  signal
}) {
  const apiKey = getApiKey();
  const startTime = performance.now();
  let firstTokenTime = null;
  let tokenCount = 0;
  let fullText = '';

  // Try FastAPI Python backend first
  try {
    const fastApiResponse = await fetch(`${FASTAPI_BASE_URL}/api/chat/stream`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages,
        model,
        temperature,
        max_tokens: maxTokens
      }),
      signal
    });

    if (fastApiResponse.ok) {
      const reader = fastApiResponse.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(':')) continue;

          if (trimmed.startsWith('data: ')) {
            try {
              const data = JSON.parse(trimmed.slice(6));
              if (data.error) {
                throw new Error(data.error);
              }
              const delta = data.delta || '';
              if (delta) {
                if (!firstTokenTime) firstTokenTime = performance.now();
                fullText += delta;
                tokenCount += Math.max(1, Math.ceil(delta.length / 4));

                const metrics = data.metrics || {
                  tokensPerSec: 400,
                  ttft: Math.round(firstTokenTime - startTime),
                  tokenCount,
                  totalTimeSec: ((performance.now() - startTime) / 1000).toFixed(2)
                };

                if (onChunk) onChunk(delta, fullText, metrics);
              }
            } catch (e) {
              console.warn('FastAPI SSE line parse error:', e);
            }
          }
        }
      }

      const totalTimeSec = ((performance.now() - startTime) / 1000).toFixed(2);
      const finalMetrics = {
        tokensPerSec: Math.round(tokenCount / Math.max(0.01, parseFloat(totalTimeSec))),
        ttft: firstTokenTime ? Math.round(firstTokenTime - startTime) : 0,
        tokenCount,
        totalTimeSec
      };

      if (onComplete) onComplete(fullText, finalMetrics);
      return;
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    console.warn('FastAPI backend unreachable, switching to direct Groq API stream:', err.message);
  }

  // Fallback to direct Groq API stream
  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true
      }),
      signal
    });

    if (!response.ok) {
      const errJson = await response.json().catch(() => ({}));
      throw new Error(errJson.error?.message || `Groq Error: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('data: [DONE]')) continue;

        if (trimmed.startsWith('data: ')) {
          try {
            const data = JSON.parse(trimmed.slice(6));
            const delta = data.choices?.[0]?.delta?.content || '';
            if (delta) {
              if (!firstTokenTime) firstTokenTime = performance.now();
              fullText += delta;
              tokenCount += Math.max(1, Math.ceil(delta.length / 4));

              const now = performance.now();
              const ttft = firstTokenTime ? Math.round(firstTokenTime - startTime) : 0;
              const durationSec = (now - (firstTokenTime || startTime)) / 1000;
              const tokensPerSec = durationSec > 0 ? Math.round(tokenCount / durationSec) : 0;

              const metrics = {
                tokensPerSec,
                ttft,
                tokenCount,
                totalTimeSec: ((now - startTime) / 1000).toFixed(2)
              };

              if (onChunk) onChunk(delta, fullText, metrics);
            }
          } catch (e) {}
        }
      }
    }

    const totalTimeSec = ((performance.now() - startTime) / 1000).toFixed(2);
    const finalMetrics = {
      tokensPerSec: Math.round(tokenCount / Math.max(0.01, parseFloat(totalTimeSec))),
      ttft: firstTokenTime ? Math.round(firstTokenTime - startTime) : 0,
      tokenCount,
      totalTimeSec
    };

    if (onComplete) onComplete(fullText, finalMetrics);
  } catch (err) {
    if (err.name === 'AbortError') return;
    if (onError) onError(err);
  }
}
