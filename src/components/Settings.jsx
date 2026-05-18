import { useState } from 'react';
import { getApiKey, setApiKey } from '../services/gemini';
import { resetProgress, getProgress } from '../services/progress';
import { lessons } from '../data/lessons';
import { Key, Trash2, ExternalLink, Shield, Save, CheckCircle } from 'lucide-react';

export default function Settings({ user }) {
  const [key, setKey] = useState(getApiKey());
  const [saved, setSaved] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const progress = getProgress();
  const totalWords = lessons.reduce((s, l) => s + l.words.length, 0);

  const handleSave = () => {
    setApiKey(key.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    if (window.confirm('Reset all learning progress? This cannot be undone.')) {
      resetProgress();
      window.location.reload();
    }
  };

  return (
    <main className="page container animate-in" style={{ maxWidth: 680, margin: '0 auto' }} id="settings-page">
      <h1 style={{ marginBottom: 8 }}>Settings</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 36 }}>Manage your account and preferences</p>

      {/* Profile */}
      <section className="settings-section" aria-labelledby="profile-heading">
        <h3 id="profile-heading"><Shield size={16} /> Profile</h3>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          {user?.photoURL && (
            <img
              src={user.photoURL}
              alt={user.displayName || 'Profile photo'}
              style={{ width: 52, height: 52, borderRadius: '50%', border: '2px solid var(--accent)' }}
              referrerPolicy="no-referrer"
            />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{user?.displayName || 'User'}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>{user?.email}</div>
          </div>
          <span className="badge badge-success" style={{ flexShrink: 0 }}>
            <Shield size={11} /> Google Auth
          </span>
        </div>
      </section>

      {/* API Key */}
      <section className="settings-section" aria-labelledby="api-heading">
        <h3 id="api-heading"><Key size={16} /> Gemini API Key</h3>
        <div className="card">
          <p style={{ color: 'var(--text-secondary)', fontSize: '.88rem', marginBottom: 14, lineHeight: 1.7 }}>
            Get a free API key from Google AI Studio to enable AI conversation.
            The free tier provides 15 requests/minute — perfect for practice sessions.
          </p>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16, fontSize: '.875rem', color: 'var(--teal)' }}
            id="get-api-key-link"
          >
            Get Free API Key <ExternalLink size={13} />
          </a>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input
              className="input"
              type={showKey ? 'text' : 'password'}
              value={key}
              onChange={e => setKey(e.target.value)}
              placeholder="Paste your Gemini API key here…"
              id="gemini-api-key-input"
              aria-label="Gemini API Key"
              style={{ flex: 1, minWidth: 200 }}
            />
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setShowKey(v => !v)}
              id="toggle-key-visibility"
              aria-label={showKey ? 'Hide API key' : 'Show API key'}
              style={{ flexShrink: 0 }}
            >
              {showKey ? 'Hide' : 'Show'}
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSave}
              id="save-api-key"
              aria-label="Save API key"
              style={{ flexShrink: 0 }}
            >
              {saved ? <><CheckCircle size={15} /> Saved!</> : <><Save size={15} /> Save</>}
            </button>
          </div>
          {saved && (
            <p className="animate-in" style={{ color: 'var(--success)', fontSize: '.82rem', marginTop: 10 }}>
              ✓ API key saved — AI conversation is ready!
            </p>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="settings-section" aria-labelledby="stats-heading">
        <h3 id="stats-heading">Your Learning Stats</h3>
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 20 }}>
            {[
              { label: 'Words Mastered', value: `${progress.wordsMastered.length} / ${totalWords}` },
              { label: 'Lessons Completed', value: `${progress.completedLessons.length} / ${lessons.length}` },
              { label: 'AI Conversations', value: progress.totalConversations },
              { label: 'Total XP', value: `${progress.xp} XP` },
              { label: 'Day Streak', value: `${progress.streak} 🔥` },
              { label: 'Quizzes Taken', value: progress.quizScores?.length ?? 0 },
            ].map((s, i) => (
              <div key={i}>
                <div style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.05em' }}>
                  {s.label}
                </div>
                <div style={{ fontWeight: 700, fontSize: '1.15rem' }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="settings-section" aria-labelledby="danger-heading">
        <h3 id="danger-heading" style={{ color: 'var(--rose)' }}>⚠️ Danger Zone</h3>
        <div className="card" style={{ borderColor: 'rgba(244,114,182,.3)' }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '.88rem', marginBottom: 16 }}>
            Permanently reset all your learning progress. This action cannot be undone.
          </p>
          <button
            className="btn btn-danger btn-sm"
            onClick={handleReset}
            id="reset-progress-btn"
            aria-label="Reset all progress"
          >
            <Trash2 size={14} /> Reset All Progress
          </button>
        </div>
      </section>
    </main>
  );
}
