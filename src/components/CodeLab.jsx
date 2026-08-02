import React, { useState, useEffect, useRef } from 'react';
import { Play, Code, Eye, Sparkles, Copy, Check, RefreshCw, Zap, Download, Upload } from 'lucide-react';
import confetti from 'canvas-confetti';
import { streamGroqCompletion } from '../services/groqApi';

const CODE_PRESETS = [
  {
    title: '3D Hologram Orb',
    prompt: 'Build an interactive 3D particle canvas orb with glowing cyan and purple lights using HTML5 Canvas & vanilla JS.'
  },
  {
    title: 'Cyberpunk Clock & Speedometer',
    prompt: 'Create a stunning futuristic Cyberpunk Digital Clock & CPU Speedometer widget with glowing neon meters and CSS keyframe animations.'
  },
  {
    title: 'Interactive Audio Visualizer',
    prompt: 'Create a synthwave interactive Web Audio frequencies visualizer with dynamic colored bars and pulsing background.'
  },
  {
    title: 'Glassmorphic Calculator',
    prompt: 'Build a beautiful glassmorphic dark mode scientific calculator with smooth button click animations and glow effects.'
  }
];

export default function CodeLab({ activeModel }) {
  const [promptInput, setPromptInput] = useState('');
  const [generatedCode, setGeneratedCode] = useState(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    body {
      margin: 0;
      height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      background: #080911;
      font-family: 'Segoe UI', Roboto, sans-serif;
      overflow: hidden;
    }
    .neon-card {
      padding: 40px;
      background: rgba(14, 18, 28, 0.7);
      border: 1px solid rgba(0, 243, 255, 0.3);
      border-radius: 20px;
      box-shadow: 0 0 30px rgba(0, 243, 255, 0.2);
      text-align: center;
      color: #fff;
      backdrop-filter: blur(12px);
      animation: float 4s ease-in-out infinite;
    }
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    h1 {
      background: linear-gradient(135deg, #00f3ff, #9d4edd);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 10px;
    }
  </style>
</head>
<body>
  <div class="neon-card">
    <h1>⚡ Groq Code Sandbox</h1>
    <p>Type a prompt above or click a preset to generate live interactive web widgets instantly.</p>
  </div>
</body>
</html>`);

  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('split'); // 'split' | 'code' | 'preview'
  const [copied, setCopied] = useState(false);
  const [metrics, setMetrics] = useState(null);
  const iframeRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      setGeneratedCode(content);
      triggerConfetti();
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#00f3ff', '#9d4edd', '#00ff88']
    });
  };

  const handleGenerate = async (presetPrompt = null) => {
    const finalPrompt = presetPrompt || promptInput;
    if (!finalPrompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setMetrics(null);

    const systemInstruction = `You are an expert web UI programmer. The user will ask for a web component, widget, or animation. 
Return ONLY a complete, standalone, valid HTML document containing all inline <style> and <script> tags necessary for it to run.
Do NOT include markdown backticks or explanations, return ONLY pure HTML source starting with <!DOCTYPE html>.`;

    const messages = [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: finalPrompt }
    ];

    let accumulativeHTML = '';

    await streamGroqCompletion({
      messages,
      model: activeModel || 'llama-3.3-70b-versatile',
      temperature: 0.5,
      maxTokens: 4096,
      onChunk: (delta, fullText, currentMetrics) => {
        // Strip any markdown block markers if model includes them
        const cleaned = fullText.replace(/^```html\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '');
        accumulativeHTML = cleaned;
        setGeneratedCode(cleaned);
        setMetrics(currentMetrics);
      },
      onComplete: (fullText, finalMetrics) => {
        const cleaned = fullText.replace(/^```html\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '');
        setGeneratedCode(cleaned);
        setMetrics(finalMetrics);
        setIsGenerating(false);
        triggerConfetti();
      },
      onError: (err) => {
        alert(`Generation Error: ${err.message}`);
        setIsGenerating(false);
      }
    });
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = () => {
    const blob = new Blob([generatedCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'groq-app.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '16px' }}>
      {/* Control Header */}
      <div className="glass-panel" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Zap size={22} className="cyan-glow" style={{ color: 'var(--accent-cyan)' }} />
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Lightning Code Studio</h2>
            {metrics && (
              <span className="speed-badge">
                ⚡ {metrics.tokensPerSec} t/s | TTFT: {metrics.ttft}ms
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', background: 'rgba(0,0,0,0.4)', padding: '3px', borderRadius: '10px' }}>
              <button
                onClick={() => setActiveTab('split')}
                className="btn-secondary"
                style={{
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  background: activeTab === 'split' ? 'rgba(0,243,255,0.2)' : 'transparent',
                  borderColor: activeTab === 'split' ? 'var(--accent-cyan)' : 'transparent'
                }}
              >
                Split View
              </button>
              <button
                onClick={() => setActiveTab('preview')}
                className="btn-secondary"
                style={{
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  background: activeTab === 'preview' ? 'rgba(0,243,255,0.2)' : 'transparent',
                  borderColor: activeTab === 'preview' ? 'var(--accent-cyan)' : 'transparent'
                }}
              >
                <Eye size={14} /> Preview
              </button>
              <button
                onClick={() => setActiveTab('code')}
                className="btn-secondary"
                style={{
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  background: activeTab === 'code' ? 'rgba(0,243,255,0.2)' : 'transparent',
                  borderColor: activeTab === 'code' ? 'var(--accent-cyan)' : 'transparent'
                }}
              >
                <Code size={14} /> Code
              </button>
            </div>

            <button onClick={handleCopyCode} className="btn-secondary" title="Copy HTML Code">
              {copied ? <Check size={16} color="var(--accent-emerald)" /> : <Copy size={16} />}
            </button>
            <button onClick={handleDownloadCode} className="btn-secondary" title="Download HTML file">
              <Download size={16} />
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()} 
              className="btn-secondary" 
              title="Upload Code File (No restrictions)"
            >
              <Upload size={16} color="var(--accent-cyan)" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              style={{ display: 'none' }}
            />
          </div>
        </div>

        {/* Input Bar */}
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            placeholder="Describe any web app, animation, or widget to generate at hyper-speed..."
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            style={{
              flex: 1,
              background: 'rgba(7, 9, 14, 0.7)',
              border: '1px solid rgba(0, 243, 255, 0.25)',
              borderRadius: '12px',
              padding: '12px 16px',
              color: '#fff',
              fontFamily: 'var(--font-main)',
              fontSize: '0.95rem',
              outline: 'none'
            }}
          />
          <button onClick={() => handleGenerate()} disabled={isGenerating} className="btn-primary">
            {isGenerating ? <RefreshCw size={18} className="spin" /> : <Sparkles size={18} />}
            <span>{isGenerating ? 'Generating...' : 'Generate Widget'}</span>
          </button>
        </div>

        {/* Quick Presets */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', alignSelf: 'center' }}>Presets:</span>
          {CODE_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPromptInput(preset.prompt);
                handleGenerate(preset.prompt);
              }}
              style={{
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                color: '#d1d5db',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '0.75rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = 'var(--accent-cyan)';
                e.target.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                e.target.style.color = '#d1d5db';
              }}
            >
              ✨ {preset.title}
            </button>
          ))}
        </div>
      </div>

      {/* Editor / Live Preview Display */}
      <div style={{ flex: 1, display: 'flex', gap: '16px', minHeight: 0 }}>
        {(activeTab === 'split' || activeTab === 'code') && (
          <div
            className="glass-panel"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              background: 'rgba(10, 12, 20, 0.85)'
            }}
          >
            <div
              style={{
                padding: '10px 16px',
                background: 'rgba(0,0,0,0.4)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Code size={14} color="var(--accent-cyan)" /> HTML5 / CSS / JS Source
            </div>
            <textarea
              value={generatedCode}
              onChange={(e) => setGeneratedCode(e.target.value)}
              style={{
                flex: 1,
                width: '100%',
                background: 'transparent',
                border: 'none',
                padding: '16px',
                color: '#818cf8',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                lineHeight: '1.5',
                resize: 'none',
                outline: 'none'
              }}
            />
          </div>
        )}

        {(activeTab === 'split' || activeTab === 'preview') && (
          <div
            className="glass-panel"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              background: '#080911'
            }}
          >
            <div
              style={{
                padding: '10px 16px',
                background: 'rgba(0,0,0,0.4)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Eye size={14} color="var(--accent-emerald)" /> Live Sandboxed Execution
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ff5f56' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffbd2e' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#27c93f' }} />
              </div>
            </div>
            <iframe
              ref={iframeRef}
              title="Groq Sandbox Preview"
              srcDoc={generatedCode}
              sandbox="allow-scripts allow-modals"
              style={{
                flex: 1,
                width: '100%',
                height: '100%',
                border: 'none',
                background: '#080911'
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
