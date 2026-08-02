import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, Copy, Check, RefreshCw, Bot, User, Zap, Terminal, Code, Cpu, Upload, X, Paperclip } from 'lucide-react';
import { marked } from 'marked';
import hljs from 'highlight.js';
import AudioVisualizer from './AudioVisualizer';
import ThinkingBlock from './ThinkingBlock';
import { streamGroqCompletion } from '../services/groqApi';

// Configure marked with highlight.js
marked.setOptions({
  highlight: function (code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
  },
  breaks: true
});

const STARTER_PROMPTS = [
  {
    icon: Code,
    title: 'Code Refactoring & Optimization',
    prompt: 'Write an optimized async JavaScript queue worker with concurrency limits and retry logic.'
  },
  {
    icon: Cpu,
    title: 'Explain Quantum Computing',
    prompt: 'Explain Quantum Entanglement and Qubits in simple terms with key mathematical principles.'
  },
  {
    icon: Terminal,
    title: 'Cyberpunk Architecture Plan',
    prompt: 'Design a microservice architecture for a real-time multiplayer high-frequency game backend.'
  },
  {
    icon: Zap,
    title: 'Deep Logic Reasoning',
    prompt: 'Analyze the Monty Hall problem step-by-step and prove mathematically why switching doors gives 2/3 probability.'
  }
];

export default function ChatInterface({ activeModel, systemInstruction, temperature, maxTokens, onOpenArchitect }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `⚡ **Welcome to NeuralFlow AI Studio!**\n\nI am powered by **Groq LPU Acceleration Engines**. How can I assist your workflow today?`,
      metrics: { tokensPerSec: 420, ttft: 45, tokenCount: 28, totalTimeSec: '0.07' }
    }
  ]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamingMetrics, setStreamingMetrics] = useState(null);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);
  const [attachedFile, setAttachedFile] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setAttachedFile({
        name: file.name,
        content: event.target.result,
        size: (file.size / 1024).toFixed(1)
      });
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isGenerating]);

  const handleSend = async (customPrompt = null) => {
    let textToSend = customPrompt || input;
    if (!textToSend.trim() && !attachedFile) return;

    if (!textToSend.trim() && attachedFile) {
      textToSend = `Analyze the attached file: ${attachedFile.name}`;
    }

    let finalContent = textToSend;
    if (attachedFile) {
      const fileExt = attachedFile.name.split('.').pop() || 'text';
      finalContent = `${textToSend}\n\n---\n### Attached File: \`${attachedFile.name}\` (${attachedFile.size} KB)\n\`\`\`${fileExt}\n${attachedFile.content}\n\`\`\``;
    }

    const userMessage = { role: 'user', content: finalContent };
    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    if (!customPrompt) setInput('');
    setAttachedFile(null);
    setIsGenerating(true);
    setStreamingMetrics(null);

    // Prepare assistant message placeholder
    const assistantMsgIndex = updatedMessages.length;
    setMessages((prev) => [
      ...prev,
      { role: 'assistant', content: '', isStreaming: true, metrics: null }
    ]);

    abortControllerRef.current = new AbortController();

    // Format conversation history for API
    const apiMessages = [
      ...(systemInstruction ? [{ role: 'system', content: systemInstruction }] : []),
      ...updatedMessages.map((m) => ({ role: m.role, content: m.content }))
    ];

    await streamGroqCompletion({
      messages: apiMessages,
      model: activeModel,
      temperature,
      maxTokens,
      signal: abortControllerRef.current.signal,
      onChunk: (delta, fullText, currentMetrics) => {
        setStreamingMetrics(currentMetrics);
        setMessages((prev) => {
          const next = [...prev];
          if (next[assistantMsgIndex]) {
            next[assistantMsgIndex] = {
              ...next[assistantMsgIndex],
              content: fullText,
              metrics: currentMetrics
            };
          }
          return next;
        });
      },
      onComplete: (fullText, finalMetrics) => {
        setMessages((prev) => {
          const next = [...prev];
          if (next[assistantMsgIndex]) {
            next[assistantMsgIndex] = {
              ...next[assistantMsgIndex],
              content: fullText,
              isStreaming: false,
              metrics: finalMetrics
            };
          }
          return next;
        });
        setIsGenerating(false);
        setStreamingMetrics(null);
      },
      onError: (err) => {
        setMessages((prev) => {
          const next = [...prev];
          if (next[assistantMsgIndex]) {
            next[assistantMsgIndex] = {
              ...next[assistantMsgIndex],
              content: `⚠️ **Error**: ${err.message}`,
              isStreaming: false
            };
          }
          return next;
        });
        setIsGenerating(false);
        setStreamingMetrics(null);
      }
    });
  };

  const handleCopyMessage = (index, content) => {
    navigator.clipboard.writeText(content);
    setCopiedIdx(index);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const parseMessageContent = (rawContent) => {
    // Extract <think>...</think> if present
    let thinkingContent = '';
    let mainContent = rawContent;

    const thinkMatch = rawContent.match(/<think>([\s\S]*?)<\/think>/i);
    if (thinkMatch) {
      thinkingContent = thinkMatch[1].trim();
      mainContent = rawContent.replace(/<think>[\s\S]*?<\/think>/i, '').trim();
    }

    const htmlContent = marked.parse(mainContent || '');

    return { thinkingContent, htmlContent };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '16px' }}>
      {/* Messages Scroll Area */}
      <div
        className="glass-panel"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}
      >
        {messages.length === 1 && (
          <div style={{ margin: 'auto', maxWidth: '720px', width: '100%', textAlign: 'center' }}>
            <h1 className="gradient-text" style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '10px' }}>
              Groq LPU Intelligence
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '28px', fontSize: '0.98rem' }}>
              Experience sub-millisecond AI reasoning and lightning-fast streaming completions.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '14px' }}>
              {STARTER_PROMPTS.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className="glass-card"
                    onClick={() => handleSend(item.prompt)}
                    style={{
                      padding: '16px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      border: '1px solid rgba(255, 255, 255, 0.08)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <div style={{ padding: '6px', borderRadius: '8px', background: 'rgba(0, 243, 255, 0.1)', color: 'var(--accent-cyan)' }}>
                        <IconComponent size={18} />
                      </div>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.title}</span>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.4' }}>{item.prompt}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          const { thinkingContent, htmlContent } = parseMessageContent(msg.content);

          return (
            <div
              key={index}
              style={{
                display: 'flex',
                gap: '14px',
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: isUser ? '80%' : '90%',
                width: isUser ? 'auto' : '100%'
              }}
            >
              {!isUser && (
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '12px',
                    background: 'linear-gradient(135deg, rgba(0,243,255,0.2), rgba(157,78,221,0.2))',
                    border: '1px solid var(--accent-cyan)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-cyan)',
                    flexShrink: 0
                  }}
                >
                  <Bot size={20} />
                </div>
              )}

              <div
                style={{
                  flex: 1,
                  background: isUser ? 'linear-gradient(135deg, rgba(0, 243, 255, 0.15), rgba(157, 78, 221, 0.15))' : 'rgba(14, 18, 28, 0.75)',
                  border: isUser ? '1px solid rgba(0, 243, 255, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: isUser ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
                  padding: '16px 20px',
                  boxShadow: isUser ? '0 4px 20px rgba(0, 243, 255, 0.15)' : '0 4px 20px rgba(0,0,0,0.3)',
                  overflowX: 'auto'
                }}
              >
                {/* Thinking Block */}
                {thinkingContent && <ThinkingBlock content={thinkingContent} />}

                {/* Message Body */}
                <div
                  className="markdown-body"
                  dangerouslySetInnerHTML={{ __html: htmlContent }}
                  style={{ fontSize: '0.95rem', lineHeight: '1.65' }}
                />

                {msg.isStreaming && <span className="streaming-cursor" />}

                {/* Metrics & Action Bar for Assistant */}
                {!isUser && !msg.isStreaming && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justify: 'space-between',
                      marginTop: '12px',
                      paddingTop: '10px',
                      borderTop: '1px solid rgba(255, 255, 255, 0.06)'
                    }}
                  >
                    {msg.metrics ? (
                      <span className="speed-badge">
                        ⚡ {msg.metrics.tokensPerSec} t/s | TTFT: {msg.metrics.ttft}ms | {msg.metrics.tokenCount} tokens ({msg.metrics.totalTimeSec}s)
                      </span>
                    ) : <div />}

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <AudioVisualizer textToRead={msg.content} />
                      <button
                        onClick={() => handleCopyMessage(index, msg.content)}
                        className="btn-secondary"
                        style={{ padding: '4px 8px', fontSize: '0.78rem' }}
                        title="Copy message"
                      >
                        {copiedIdx === index ? <Check size={14} color="var(--accent-emerald)" /> : <Copy size={14} />}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {isUser && (
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    flexShrink: 0
                  }}
                >
                  <User size={20} />
                </div>
              )}
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="glass-panel" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {attachedFile && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'rgba(0, 243, 255, 0.08)',
              border: '1px solid rgba(0, 243, 255, 0.25)',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '0.82rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-cyan)' }}>
              <Paperclip size={14} />
              <span style={{ fontWeight: 600 }}>{attachedFile.name}</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>({attachedFile.size} KB)</span>
            </div>
            <button
              onClick={() => setAttachedFile(null)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.6)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <X size={14} />
            </button>
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            onClick={onOpenArchitect}
            className="btn-secondary"
            style={{ padding: '10px', borderRadius: '12px' }}
            title="Open AI Prompt Architect"
          >
            <Sparkles size={18} color="var(--accent-purple)" />
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary"
            style={{ padding: '10px', borderRadius: '12px' }}
            title="Upload Any File (No restrictions)"
          >
            <Upload size={18} color="var(--accent-cyan)" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />

          <input
            type="text"
            placeholder="Ask Groq anything... (Press Enter to send)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            style={{
              flex: 1,
              background: 'rgba(7, 9, 14, 0.7)',
              border: '1px solid rgba(0, 243, 255, 0.25)',
              borderRadius: '12px',
              padding: '12px 18px',
              color: '#fff',
              fontFamily: 'var(--font-main)',
              fontSize: '0.96rem',
              outline: 'none'
            }}
          />

          <button
            onClick={() => handleSend()}
            disabled={isGenerating || (!input.trim() && !attachedFile)}
            className="btn-primary"
            style={{ padding: '12px 22px' }}
          >
            {isGenerating ? <RefreshCw size={18} className="spin" /> : <Send size={18} />}
            <span>{isGenerating ? 'Streaming...' : 'Send'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
