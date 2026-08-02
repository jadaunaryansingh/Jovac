import React, { useState } from 'react';
import { Brain, ChevronDown, ChevronRight, Sparkles } from 'lucide-react';

export default function ThinkingBlock({ content }) {
  const [isOpen, setIsOpen] = useState(true);

  if (!content || !content.trim()) return null;

  return (
    <div
      style={{
        margin: '10px 0 16px 0',
        borderRadius: '12px',
        background: 'rgba(157, 78, 221, 0.08)',
        border: '1px solid rgba(157, 78, 221, 0.25)',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(157, 78, 221, 0.08)'
      }}
    >
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          cursor: 'pointer',
          background: 'rgba(157, 78, 221, 0.12)',
          userSelect: 'none'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--accent-purple)', fontWeight: 600, fontSize: '0.85rem' }}>
          <Brain size={16} className="purple-glow" />
          <span>Deep Reasoning Chain & Steps</span>
          <span
            style={{
              fontSize: '0.7rem',
              padding: '2px 8px',
              borderRadius: '10px',
              background: 'rgba(157, 78, 221, 0.2)',
              color: '#d8b4fe',
              border: '1px solid rgba(157, 78, 221, 0.3)'
            }}
          >
            Groq Thought Process
          </span>
        </div>
        <div style={{ color: 'var(--accent-purple)', display: 'flex', alignItems: 'center' }}>
          {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </div>
      </div>

      {isOpen && (
        <div
          style={{
            padding: '14px 16px',
            fontSize: '0.86rem',
            lineHeight: '1.6',
            color: '#d1d5db',
            fontFamily: 'var(--font-mono)',
            whiteSpace: 'pre-wrap',
            borderTop: '1px dashed rgba(157, 78, 221, 0.2)',
            background: 'rgba(7, 9, 14, 0.4)'
          }}
        >
          {content}
        </div>
      )}
    </div>
  );
}
