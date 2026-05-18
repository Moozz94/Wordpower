import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { startChat, sendMessage, getApiKey } from '../services/gemini';
import { speak, stopSpeaking, createRecognition, isSTTSupported } from '../services/speech';
import { incrementConversations } from '../services/progress';
import { ieltsTopics } from '../data/lessons';
import { Mic, MicOff, Send, Volume2, Settings, Sparkles, RefreshCw } from 'lucide-react';

function TypingIndicator() {
  return (
    <div className="chat-msg ai" aria-label="AI is typing">
      <div className="msg-label">WordPower AI</div>
      <div style={{ display: 'flex', gap: 5, alignItems: 'center', padding: '2px 0' }}>
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  );
}

export default function Conversation() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [processingVoice, setProcessingVoice] = useState(false);
  const [started, setStarted] = useState(false);
  const [mode, setMode] = useState('free');
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const hasKey = !!getApiKey();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleStart = async (chatMode) => {
    if (!hasKey) { navigate('/settings'); return; }
    setMode(chatMode);
    setLoading(true);
    try {
      const context = chatMode === 'ielts'
        ? `IELTS speaking practice. Topic: "${ieltsTopics[Math.floor(Math.random() * ieltsTopics.length)]}". Act as an IELTS examiner.`
        : 'Free English conversation practice. Be natural, friendly and encouraging.';
      const greeting = await startChat(context);
      setMessages([{ role: 'ai', text: greeting }]);
      setStarted(true);
      incrementConversations();
    } catch (err) {
      alert('Error starting chat: ' + err.message);
    }
    setLoading(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    setLoading(true);
    try {
      const reply = await sendMessage(text);
      setMessages(prev => [...prev, { role: 'ai', text: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: '⚠️ ' + err.message }]);
    }
    setLoading(false);
  }, [input, loading]);

  const handleMic = () => {
    if (!isSTTSupported()) {
      alert('Speech recognition requires Google Chrome. Please open this app in Chrome.');
      return;
    }
    if (recording) {
      recognitionRef.current?.stop();
      setRecording(false);
      setProcessingVoice(true);
      return;
    }
    const rec = createRecognition(
      (transcript) => {
         setInput(transcript);
         setProcessingVoice(false);
      },
      () => {
         setRecording(false);
         setProcessingVoice(false);
      },
      (err) => { 
         console.error(err); 
         setRecording(false); 
         setProcessingVoice(false); 
      }
    );
    if (rec) {
      rec.start();
      setRecording(true);
      recognitionRef.current = rec;
    }
  };

  const handleSpeak = (text) => {
    stopSpeaking();
    speak(text);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleReset = () => {
    stopSpeaking();
    setMessages([]);
    setStarted(false);
    setInput('');
    setLoading(false);
    setRecording(false);
    setProcessingVoice(false);
  };

  if (!hasKey) {
    return (
      <div className="page container animate-in text-center" style={{ paddingTop: 80 }} id="conversation-no-key">
        <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🔑</div>
        <h2 style={{ marginBottom: 12 }}>Gemini API Key Required</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 28, maxWidth: 460, margin: '0 auto 28px' }}>
          Add your free Gemini API key in Settings to unlock AI conversation practice. It takes only 30 seconds.
        </p>
        <button className="btn btn-primary" onClick={() => navigate('/settings')} id="go-to-settings">
          <Settings size={15} /> Configure API Key
        </button>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="page container animate-in text-center" style={{ paddingTop: 60 }} id="conversation-start">
        <div style={{ fontSize: '3.5rem', marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>🤖</div>
        <h1 style={{ marginBottom: 10 }}>AI Conversation Practice</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 40, maxWidth: 480, margin: '0 auto 40px' }}>
          Practice English with your AI tutor. Choose a conversation mode to begin.
        </p>
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
          <div
            className="card"
            style={{ maxWidth: 260, cursor: 'pointer', textAlign: 'left', transition: 'var(--t)' }}
            onClick={() => handleStart('free')}
            id="start-free-chat"
            role="button"
            tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && handleStart('free')}
          >
            <div style={{ fontSize: '2rem', marginBottom: 14 }}>💬</div>
            <h3 style={{ marginBottom: 8 }}>Free Conversation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '.85rem', lineHeight: 1.6 }}>
              Chat naturally about any topic to build fluency and confidence
            </p>
          </div>
          <div
            className="card"
            style={{ maxWidth: 260, cursor: 'pointer', textAlign: 'left', transition: 'var(--t)' }}
            onClick={() => handleStart('ielts')}
            id="start-ielts-chat"
            role="button"
            tabIndex={0}
            onKeyDown={e => e.key === 'Enter' && handleStart('ielts')}
          >
            <div style={{ fontSize: '2rem', marginBottom: 14 }}>🎯</div>
            <h3 style={{ marginBottom: 8 }}>IELTS Speaking</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '.85rem', lineHeight: 1.6 }}>
              Practice with an AI IELTS examiner on real exam topics
            </p>
          </div>
        </div>
        {loading && <p style={{ marginTop: 28, color: 'var(--text-muted)', fontSize: '.9rem' }}>Starting session…</p>}
      </div>
    );
  }

  return (
    <div className="chat-container" id="conversation-page">
      {/* Header */}
      <div className="chat-header" role="banner">
        <Sparkles size={16} color="var(--accent)" aria-hidden />
        <span style={{ fontWeight: 600, fontSize: '.9rem' }}>
          {mode === 'ielts' ? 'IELTS Speaking Practice' : 'Free Conversation'}
        </span>
        <span className="badge badge-accent" style={{ marginLeft: 'auto' }}>Gemini 2.0 Flash</span>
        <button
          className="btn-icon"
          onClick={handleReset}
          title="Start new conversation"
          id="reset-chat"
          aria-label="Start a new conversation"
          style={{ marginLeft: 8, width: 34, height: 34 }}
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {/* Messages */}
      <div
        className="chat-messages"
        role="log"
        aria-label="Conversation messages"
        aria-live="polite"
      >
        {messages.map((m, i) => (
          <div key={i} className={`chat-msg ${m.role}`} id={`msg-${i}`}>
            {m.role === 'ai' && <div className="msg-label">WordPower AI</div>}
            <div>{m.text}</div>
            {m.role === 'ai' && (
              <button
                onClick={() => handleSpeak(m.text)}
                style={{ background: 'none', border: 'none', color: 'var(--teal)', cursor: 'pointer', marginTop: 8, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '.78rem', fontFamily: 'var(--font)' }}
                aria-label="Listen to this message"
              >
                <Volume2 size={13} /> Listen
              </button>
            )}
          </div>
        ))}
        {loading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <div className="chat-input-bar" role="form" aria-label="Send a message">
        <button
          className={`mic-btn ${recording ? 'recording' : ''}`}
          onClick={handleMic}
          id="mic-btn"
          aria-label={recording ? 'Stop recording' : 'Start voice input'}
          aria-pressed={recording}
        >
          {recording ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
        <input
          ref={inputRef}
          className="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={recording ? 'Listening…' : processingVoice ? 'Processing voice…' : 'Type your message…'}
          disabled={loading || processingVoice}
          id="chat-input"
          aria-label="Message input"
          maxLength={2000}
        />
        <button
          className="send-btn"
          onClick={handleSend}
          disabled={loading || !input.trim()}
          id="send-btn"
          aria-label="Send message"
        >
          <Send size={17} />
        </button>
      </div>
    </div>
  );
}
