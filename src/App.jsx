import { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { onAuthChange } from './services/firebase';
import Navbar from './components/Navbar';
import Landing from './components/Landing';
import Dashboard from './components/Dashboard';
import Lessons from './components/Lessons';
import LessonDetail from './components/LessonDetail';
import Quiz from './components/Quiz';
import Conversation from './components/Conversation';
import Settings from './components/Settings';
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthChange((u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: '100vh', flexDirection: 'column', gap: 20 }}>
        <div className="spinner" />
        <p style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>Loading WordPower…</p>
      </div>
    );
  }

  if (!user) return <Landing />;

  return (
    <ErrorBoundary>
      <Navbar user={user} />
      <Routes>
        <Route path="/" element={<Dashboard user={user} />} />
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/lessons/:id" element={<LessonDetail />} />
        <Route path="/quiz/:id" element={<Quiz />} />
        <Route path="/conversation" element={<Conversation />} />
        <Route path="/settings" element={<Settings user={user} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
