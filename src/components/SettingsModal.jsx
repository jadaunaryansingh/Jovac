import React, { useState } from 'react';
import { Settings, Key, Sliders, ShieldCheck, X, Save } from 'lucide-react';
import { getApiKey, saveApiKey, GROQ_MODELS } from '../services/groqApi';

export default function SettingsModal({
  isOpen,
  onClose,
  activeModel,
  setActiveModel,
  temperature,
  setTemperature,
  maxTokens,
  setMaxTokens,
  systemInstruction,
  setSystemInstruction
}) {
  const [apiKeyInput, setApiKeyInput] = useState(getApiKey());
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    saveApiKey(apiKeyInput);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 800);
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Settings size={22} className="cyan-glow" style={{ color: 'var(--accent-cyan)' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Groq Neural Settings</h3>
          </div>
          <button onClick={onClose} className="btn-secondary" style={{ padding: '6px' }}>
            <X size={18} />
          </button>
        </div>

        {/* API Key Input */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', color: 'var(--accent-cyan)', marginBottom: '8px', fontWeight: 600 }}>
            <Key size={16} /> Groq API Key
          </label>
          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="gsk_..."
            style={{
              width: '100%',
              background: 'rgba(7, 9, 14, 0.7)',
              border: '1px solid rgba(0, 243, 255, 0.3)',
              borderRadius: '12px',
              padding: '12px 14px',
              color: '#fff',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.9rem',
              outline: 'none'
            }}
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
            Pre-configured with key. Stored locally in your browser.
          </span>
        </div>

        {/* Model Selection */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '8px', fontWeight: 600 }}>
            Active AI Model
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
            {GROQ_MODELS.map((model) => (
              <div
                key={model.id}
                onClick={() => setActiveModel(model.id)}
                style={{
                  padding: '12px',
                  borderRadius: '12px',
                  background: activeModel === model.id ? 'rgba(0, 243, 255, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                  border: activeModel === model.id ? '1px solid var(--accent-cyan)' : '1px solid rgba(255, 255, 255, 0.08)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.88rem', color: activeModel === model.id ? 'var(--accent-cyan)' : '#fff' }}>
                    {model.name}
                  </span>
                  <span style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '8px', background: 'rgba(255,255,255,0.06)', color: 'var(--accent-emerald)' }}>
                    {model.speed}
                  </span>
                </div>
                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{model.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* System Instructions */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-main)', marginBottom: '8px', fontWeight: 600 }}>
            System Persona / Instructions
          </label>
          <textarea
            value={systemInstruction}
            onChange={(e) => setSystemInstruction(e.target.value)}
            rows={3}
            style={{
              width: '100%',
              background: 'rgba(7, 9, 14, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              borderRadius: '12px',
              padding: '10px 14px',
              color: '#fff',
              fontFamily: 'var(--font-main)',
              fontSize: '0.88rem',
              outline: 'none',
              resize: 'none'
            }}
          />
        </div>

        {/* Parameters Sliders */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
              <span>Temperature</span>
              <span style={{ color: 'var(--accent-cyan)' }}>{temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-cyan)' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
              <span>Max Tokens</span>
              <span style={{ color: 'var(--accent-purple)' }}>{maxTokens}</span>
            </div>
            <input
              type="range"
              min="512"
              max="8192"
              step="256"
              value={maxTokens}
              onChange={(e) => setMaxTokens(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-purple)' }}
            />
          </div>
        </div>

        <button onClick={handleSave} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          {savedSuccess ? <ShieldCheck size={18} color="var(--accent-emerald)" /> : <Save size={18} />}
          <span>{savedSuccess ? 'Settings Saved!' : 'Save & Apply Settings'}</span>
        </button>
      </div>
    </div>
  );
}
