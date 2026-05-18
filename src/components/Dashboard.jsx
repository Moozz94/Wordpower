import { useNavigate } from 'react-router-dom';
import { getProgress } from '../services/progress';
import { lessons } from '../data/lessons';
import { Flame, BookOpen, Brain, Zap, ArrowRight, Trophy } from 'lucide-react';

export default function Dashboard({ user }) {
  const navigate = useNavigate();
  const progress = getProgress();
  const totalWords = lessons.reduce((sum, l) => sum + l.words.length, 0);
  const pct = totalWords > 0 ? Math.round((progress.wordsMastered.length / totalWords) * 100) : 0;

  const stats = [
    {
      icon: <Flame size={22} />,
      value: progress.streak,
      label: 'Day Streak',
      bg: 'rgba(251,191,36,.15)',
      color: '#fbbf24',
    },
    {
      icon: <BookOpen size={22} />,
      value: `${progress.completedLessons.length}/${lessons.length}`,
      label: 'Lessons Done',
      bg: 'var(--accent-dim)',
      color: 'var(--accent)',
    },
    {
      icon: <Brain size={22} />,
      value: progress.wordsMastered.length,
      label: 'Words Mastered',
      bg: 'rgba(0,212,200,.12)',
      color: 'var(--teal)',
    },
    {
      icon: <Zap size={22} />,
      value: progress.xp,
      label: 'Total XP',
      bg: 'rgba(244,114,182,.12)',
      color: 'var(--rose)',
    },
  ];

  const quickActions = [
    {
      emoji: '📖',
      title: 'Continue Learning',
      desc: 'Pick up where you left off with vocabulary lessons',
      linkText: 'Go to Lessons',
      linkColor: 'var(--accent)',
      bg: 'var(--accent-dim)',
      to: '/lessons',
      id: 'qa-lessons',
    },
    {
      emoji: '🤖',
      title: 'Practice Speaking',
      desc: 'Have an AI conversation to improve your English fluency',
      linkText: 'Start Chat',
      linkColor: 'var(--teal)',
      bg: 'rgba(0,212,200,.1)',
      to: '/conversation',
      id: 'qa-chat',
    },
    {
      emoji: '🏆',
      title: 'Take a Quiz',
      desc: 'Test your vocabulary knowledge with interactive quizzes',
      linkText: 'Start Quiz',
      linkColor: 'var(--rose)',
      bg: 'rgba(244,114,182,.1)',
      to: null,
      id: 'qa-quiz',
      onClick: () => {
        const next = lessons.find(l => !progress.completedLessons.includes(l.id));
        navigate(`/quiz/${next ? next.id : 1}`);
      },
    },
  ];

  const recentScores = progress.quizScores.slice(-3).reverse();
  const firstName = user?.displayName?.split(' ')[0] || 'Learner';

  return (
    <main className="page container animate-in" id="dashboard-page">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ marginBottom: 6 }}>Welcome back, {firstName}! 👋</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          You've mastered <strong style={{ color: 'var(--accent)' }}>{progress.wordsMastered.length}</strong> of{' '}
          <strong>{totalWords}</strong> words.{' '}
          {pct >= 80 ? 'Incredible progress! 🎉' : pct >= 40 ? 'Keep it up! 💪' : 'Every word counts — let\'s learn! 🚀'}
        </p>
      </div>

      {/* Stats */}
      <div className="stats-grid animate-in-d1" style={{ marginBottom: 32 }}>
        {stats.map((s, i) => (
          <div className="card stat-card" key={i}>
            <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <h2 style={{ marginBottom: 16 }}>Quick Actions</h2>
      <div className="grid grid-3 animate-in-d2" style={{ marginBottom: 32 }}>
        {quickActions.map((a) => (
          <div
            key={a.id}
            className="card quick-action-card"
            onClick={a.onClick || (() => navigate(a.to))}
            id={a.id}
            role="button"
            tabIndex={0}
            aria-label={a.title}
            onKeyDown={e => e.key === 'Enter' && (a.onClick ? a.onClick() : navigate(a.to))}
          >
            <div className="qa-icon" style={{ background: a.bg }}>{a.emoji}</div>
            <h3 style={{ marginBottom: 8 }}>{a.title}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '.85rem', lineHeight: 1.6 }}>{a.desc}</p>
            <div className="qa-link" style={{ color: a.linkColor }}>
              {a.linkText} <ArrowRight size={14} />
            </div>
          </div>
        ))}
      </div>

      {/* Overall Progress */}
      <div className="card animate-in-d3" style={{ marginBottom: recentScores.length > 0 ? 24 : 0 }}>
        <div className="flex-between" style={{ marginBottom: 12 }}>
          <h3>Vocabulary Mastery</h3>
          <span className="badge badge-accent">{pct}%</span>
        </div>
        <div className="progress-bar" style={{ height: 10 }}>
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <p style={{ fontSize: '.82rem', color: 'var(--text-muted)', marginTop: 8 }}>
          {progress.wordsMastered.length} / {totalWords} words mastered
        </p>
      </div>

      {/* Recent Quiz Scores */}
      {recentScores.length > 0 && (
        <>
          <h2 style={{ margin: '24px 0 16px' }}>Recent Quiz Scores</h2>
          <div className="grid grid-3">
            {recentScores.map((s, i) => {
              const lesson = lessons.find(l => l.id === s.lessonId);
              const p2 = Math.round((s.score / s.total) * 100);
              return (
                <div className="card" key={i}>
                  <div className="flex-between" style={{ marginBottom: 10 }}>
                    <span style={{ fontSize: '.82rem', color: 'var(--text-secondary)' }}>
                      {lesson?.icon} {lesson?.title || `Lesson ${s.lessonId}`}
                    </span>
                    <span className={`badge ${p2 >= 80 ? 'badge-success' : p2 >= 50 ? 'badge-accent' : 'badge-rose'}`}>
                      {p2}%
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${p2}%` }} />
                  </div>
                  <p style={{ fontSize: '.78rem', color: 'var(--text-muted)', marginTop: 8 }}>
                    {s.score}/{s.total} correct
                  </p>
                </div>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
