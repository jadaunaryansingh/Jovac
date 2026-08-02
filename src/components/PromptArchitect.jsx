import React, { useState } from 'react';
import { Wand2, Copy, Check, Sparkles, X, ArrowRight } from 'lucide-react';
import { streamGroqCompletion } from '../services/groqApi';

export default function PromptArchitect({ isOpen, onClose, onApplyPrompt, activeModel }) {
  const [simpleInput, setSimpleInput] = useState('');
  const [enhancedResult, setEnhancedResult] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleEnhance = async () => {
    if (!simpleInput.trim() || isEnhancing) return;
    setIsEnhancing(true);
    setEnhancedResult('');

    const systemPrompt = `You are a World-Class Prompt Engineer. Transform the user's basic prompt into a highly effective, structured, detailed prompt.
Include:
1. Context & Goal
2. Specific Technical/Creative Directives
3. Output Format & Constraints
Do NOT output conversation, return ONLY the optimized prompt text.`;

    await streamGroqCompletion({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: simpleInput }
      ],
      model: activeModel || 'llama-3.3-70b-versatile',
      temperature: 0.7,
      onChunk: (delta, fullText) => {
        setEnhancedResult(fullText);
      },
      onComplete: () => {
        setIsEnhancing(false);
      },
      onError: (err) => {
        alert(err.message);
        setIsEnhancing(false);
      }
    });
  };

  const handleUsePrompt = () => {
    onApplyPrompt(enhancedResult || simpleInput);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content" style={{ padding: '24px', maxWidth: '680px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Wand2 size={24} className="cyan-glow" style={{ color: 'var(--accent-cyan)' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>AI Prompt Architect</h3>
          </div>
          <button onClick={onClose} className="btn-secondary" style={{ padding: '6px' }}>
            <X size={18} />
          </button>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>
          Convert simple ideas into detailed, high-performance instructions using Groq reasoning.
        </p>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--accent-cyan)', marginBottom: '6px' }}>
            Initial Idea / Simple Prompt:
          </label>
          <textarea
            value={simpleInput}
            onChange={(e) => setSimpleInput(e.target.value)}
            placeholder="e.g. Write a script for a cyberpunk movie intro"
            rows={3}
            style={{
              width: '100%',
              background: 'rgba(7, 9, 14, 0.7)',
              border: '1px solid rgba(0, 243, 255, 0.25)',
              borderRadius: '12px',
              padding: '12px',
              color: '#fff',
              fontFamily: 'var(--font-main)',
              fontSize: '0.92rem',
              outline: 'none',
              resize: 'none'
            }}
          />
        </div>

        <button
          onClick={handleEnhance}
          disabled={isEnhancing || !simpleInput.trim()}
          className="btn-primary"
          style={{ width: '100%', justifyContent: 'center', marginBottom: '20px' }}
        >
          <Sparkles size={18} />
          <span>{isEnhancing ? 'Architecting Prompt...' : 'Architect Master Prompt'}</span>
        </button>

        {enhancedResult && (
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--accent-emerald)', marginBottom: '6px' }}>
              Optimized Groq Master Prompt:
            </label>
            <div
              style={{
                background: 'rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(0, 255, 136, 0.3)',
                borderRadius: '12px',
                padding: '14px',
                color: '#e5e7eb',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                lineHeight: '1.6',
                maxHeight: '220px',
                overflowY: 'auto'
              }}
            >
              {enhancedResult}
            </div>
          </div>
        )}

        {enhancedResult && (
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              onClick={() => {
                navigator.clipboard.writeText(enhancedResult);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="btn-secondary"
            >
              {copied ? <Check size={16} color="var(--accent-emerald)" /> : <Copy size={16} />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button onClick={handleUsePrompt} className="btn-primary">
              <span>Inject into Chat</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
