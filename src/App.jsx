import React, { useState } from 'react';
import { Zap, MessageSquare, Code, Wand2 } from 'lucide-react';
import ParticleCanvas from './components/ParticleCanvas';
import ChatInterface from './components/ChatInterface';
import CodeLab from './components/CodeLab';
import PromptArchitect from './components/PromptArchitect';
import { GROQ_MODELS } from './services/groqApi';

export default function App() {
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'codelab'
  const [activeModel, setActiveModel] = useState('llama-3.3-70b-versatile');
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(4096);
  const [systemInstruction, setSystemInstruction] = useState(
    'You are NeuralFlow AI, an elite AI assistant powered by Groq LPU technology. Provide concise, highly accurate, and beautifully structured responses with markdown code blocks where applicable.'
  );

  const [isArchitectOpen, setIsArchitectOpen] = useState(false);

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: '#07090e'
      }}
    >
      {/* Dynamic 60FPS Interactive Background Canvas */}
      <ParticleCanvas />

      {/* Header Navigation */}
      <header
        className="glass-panel"
        style={{
          margin: '12px 16px 0 16px',
          padding: '12px 24px',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(0, 243, 255, 0.4)'
            }}
          >
            <Zap size={22} color="#fff" />
          </div>
          <div>
            <h1 className="gradient-text" style={{ fontSize: '1.25rem', fontWeight: 800, lineHeight: '1.1' }}>
              NEURALFLOW AI
            </h1>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              GROQ LPU HYPER-SPEED INTELLIGENCE
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(0, 0, 0, 0.5)',
            padding: '4px',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}
        >
          <button
            onClick={() => setActiveTab('chat')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 18px',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'chat' ? 'linear-gradient(135deg, rgba(0, 243, 255, 0.25), rgba(157, 78, 221, 0.25))' : 'transparent',
              color: activeTab === 'chat' ? '#fff' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: activeTab === 'chat' ? '0 0 15px rgba(0, 243, 255, 0.2)' : 'none'
            }}
          >
            <MessageSquare size={16} color={activeTab === 'chat' ? 'var(--accent-cyan)' : 'currentColor'} />
            <span>Hyper Chat</span>
          </button>

          <button
            onClick={() => setActiveTab('codelab')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 18px',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'codelab' ? 'linear-gradient(135deg, rgba(0, 243, 255, 0.25), rgba(157, 78, 221, 0.25))' : 'transparent',
              color: activeTab === 'codelab' ? '#fff' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.88rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: activeTab === 'codelab' ? '0 0 15px rgba(0, 243, 255, 0.2)' : 'none'
            }}
          >
            <Code size={16} color={activeTab === 'codelab' ? 'var(--accent-cyan)' : 'currentColor'} />
            <span>Lightning Code Studio</span>
          </button>
        </div>

        {/* Right Actions & Model Picker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => setIsArchitectOpen(true)} className="btn-secondary" title="Prompt Architect">
            <Wand2 size={16} color="var(--accent-purple)" />
          </button>
        </div>
      </header>

      {/* Main App Workspace */}
      <main
        style={{
          flex: 1,
          padding: '16px',
          overflow: 'hidden',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {activeTab === 'chat' && (
          <ChatInterface
            activeModel={activeModel}
            systemInstruction={systemInstruction}
            temperature={temperature}
            maxTokens={maxTokens}
            onOpenArchitect={() => setIsArchitectOpen(true)}
          />
        )}

        {activeTab === 'codelab' && <CodeLab activeModel={activeModel} />}
      </main>

      {/* Prompt Architect Modal */}
      <PromptArchitect
        isOpen={isArchitectOpen}
        onClose={() => setIsArchitectOpen(false)}
        activeModel={activeModel}
        onApplyPrompt={(prompt) => {
          setActiveTab('chat');
        }}
      />
    </div>
  );
}
