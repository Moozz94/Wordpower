import { signInWithGoogle } from '../services/firebase';
import { BookOpen, Brain, Mic, Award, Sparkles, Zap } from 'lucide-react';

export default function Landing() {
  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      alert('Sign-in failed. Check your Firebase configuration and ensure Google Auth is enabled in Firebase Console.');
    }
  };

  const features = [
    { icon: <BookOpen size={15} />, text: '6+ Vocabulary Modules' },
    { icon: <Brain size={15} />, text: 'AI Conversation Practice' },
    { icon: <Mic size={15} />, text: 'Free Speech Recognition' },
    { icon: <Award size={15} />, text: 'IELTS Preparation' },
    { icon: <Sparkles size={15} />, text: 'Gemini AI Powered' },
    { icon: <Zap size={15} />, text: '100% Free to Use' },
  ];

  const stats = [
    { value: '500+', label: 'Vocabulary Words' },
    { value: '6', label: 'Themed Modules' },
    { value: '∞', label: 'AI Conversations' },
  ];

  return (
    <div className="landing" id="landing-page">
      <div className="landing-bg" aria-hidden="true" />

      <div className="landing-hero">
        <div className="landing-pill" id="landing-pill">
          <Sparkles size={12} /> Based on Norman Lewis's Word Power Made Easy
        </div>

        <h1 className="landing-title">
          Master English with<br />
          <span className="landing-title-grad">WordPower AI</span>
        </h1>

        <p className="landing-sub">
          Build an extraordinary vocabulary using proven etymology methods.
          Practice with AI conversation, ace your IELTS, and speak with real confidence — all for free.
        </p>

        <button
          className="google-btn"
          onClick={handleSignIn}
          id="google-sign-in"
          aria-label="Sign in with Google"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>

        <div className="features-row" role="list" aria-label="App features">
          {features.map((f, i) => (
            <div key={i} className="feature-chip" role="listitem">{f.icon} {f.text}</div>
          ))}
        </div>
      </div>

      <div className="landing-stats" aria-label="App statistics">
        <div className="landing-stats-inner">
          {stats.map((s, i) => (
            <div key={i}>
              <div className="ls-val">{s.value}</div>
              <div className="ls-lab">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
