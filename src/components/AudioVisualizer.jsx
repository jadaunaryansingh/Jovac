import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Radio } from 'lucide-react';

export default function AudioVisualizer({ textToRead }) {
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    // Stop playing if text changes or unmounts
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in your browser.');
      return;
    }

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      if (!textToRead) return;
      window.speechSynthesis.cancel();

      // Clean markdown tags for clear speech
      const cleanText = textToRead
        .replace(/```[\s\S]*?```/g, 'Code block omitted.')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/[*#_~]/g, '')
        .slice(0, 800); // Reasonably sized read chunk

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;

      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
      <button
        onClick={toggleSpeak}
        className="btn-secondary"
        title={isPlaying ? 'Stop Voice Output' : 'Read AI Response Aloud'}
        style={{
          padding: '4px 10px',
          fontSize: '0.78rem',
          borderRadius: '20px',
          background: isPlaying ? 'rgba(0, 243, 255, 0.15)' : 'rgba(255,255,255,0.05)',
          borderColor: isPlaying ? 'var(--accent-cyan)' : 'rgba(255,255,255,0.1)'
        }}
      >
        {isPlaying ? (
          <>
            <VolumeX size={14} style={{ color: 'var(--accent-cyan)' }} />
            <span>Mute Voice</span>
          </>
        ) : (
          <>
            <Volume2 size={14} />
            <span>Read Aloud</span>
          </>
        )}
      </button>

      {isPlaying && (
        <div className="audio-waves-container">
          <div className="audio-bar" />
          <div className="audio-bar" />
          <div className="audio-bar" />
          <div className="audio-bar" />
          <div className="audio-bar" />
        </div>
      )}
    </div>
  );
}
