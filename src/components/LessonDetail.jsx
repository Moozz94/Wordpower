import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { lessons } from '../data/lessons';
import { speak, stopSpeaking } from '../services/speech';
import { masterWord, completeLesson } from '../services/progress';
import { Volume2, ChevronLeft, ChevronRight, CheckCircle, ArrowLeft } from 'lucide-react';

export default function LessonDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const lesson = lessons.find(l => l.id === parseInt(id));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [mastered, setMastered] = useState(new Set());

  if (!lesson) {
    return (
      <div className="page container flex-center" style={{ flexDirection: 'column', gap: 16 }}>
        <div style={{ fontSize: '3rem' }}>📭</div>
        <h2>Lesson not found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/lessons')}>
          <ArrowLeft size={16} /> Back to Lessons
        </button>
      </div>
    );
  }

  const word = lesson.words[currentIndex];
  const isLast = currentIndex === lesson.words.length - 1;
  const pct = Math.round(((currentIndex + 1) / lesson.words.length) * 100);

  const handleSpeak = async () => {
    if (speaking) return;
    setSpeaking(true);
    await speak(`${word.word}. ${word.definition}`);
    setSpeaking(false);
  };

  const handleMaster = () => {
    masterWord(word.word);
    setMastered(prev => new Set(prev).add(word.word));
  };

  const handleNext = () => {
    stopSpeaking();
    setSpeaking(false);
    if (isLast) {
      completeLesson(lesson.id);
      navigate(`/quiz/${lesson.id}`);
    } else {
      setCurrentIndex(i => i + 1);
    }
  };

  const handlePrev = () => {
    stopSpeaking();
    setSpeaking(false);
    if (currentIndex > 0) setCurrentIndex(i => i - 1);
  };

  const isMastered = mastered.has(word.word);

  return (
    <main className="page container animate-in" id="lesson-detail-page">
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => navigate('/lessons')}
        style={{ marginBottom: 24 }}
        id="back-to-lessons"
      >
        <ArrowLeft size={15} /> Back to Lessons
      </button>

      {/* Progress header */}
      <div className="flex-between" style={{ marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="badge badge-accent">{lesson.icon} {lesson.title}</span>
          <h2 style={{ marginTop: 10 }}>Word {currentIndex + 1} of {lesson.words.length}</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>{pct}%</span>
          <div className="progress-bar" style={{ width: 160 }}>
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Word card */}
      <div
        className="card word-card"
        style={{ maxWidth: 680, margin: '0 auto' }}
        id={`word-card-${word.word.toLowerCase().replace(/\s/g, '-')}`}
      >
        <div className="word-main" aria-label={`Word: ${word.word}`}>{word.word}</div>
        <div className="word-pronunciation" aria-label={`Pronunciation: ${word.pronunciation}`}>
          {word.pronunciation}
        </div>

        <button
          className={`btn btn-sm ${speaking ? 'btn-accent' : 'btn-secondary'}`}
          onClick={handleSpeak}
          disabled={speaking}
          style={{ margin: '0 auto 20px', display: 'flex' }}
          id="listen-btn"
          aria-label={speaking ? 'Speaking…' : `Listen to ${word.word}`}
        >
          <Volume2 size={15} /> {speaking ? 'Speaking…' : 'Listen'}
        </button>

        <div className="word-definition" role="definition">{word.definition}</div>

        <div className="word-etymology">
          <strong>Etymology:</strong> {word.etymology}
        </div>

        <div className="word-example">
          <strong>Example:</strong> "{word.example}"
        </div>

        {!isMastered ? (
          <button
            className="btn btn-accent"
            onClick={handleMaster}
            style={{ margin: '0 auto', display: 'flex' }}
            id="master-btn"
            aria-label={`Mark ${word.word} as mastered`}
          >
            <CheckCircle size={15} /> Mark as Mastered
          </button>
        ) : (
          <span className="badge badge-success" style={{ display: 'inline-flex', margin: '0 auto' }}>
            <CheckCircle size={12} /> Mastered!
          </span>
        )}

        <div className="word-nav" role="navigation" aria-label="Word navigation">
          <button
            className="btn btn-secondary btn-sm"
            onClick={handlePrev}
            disabled={currentIndex === 0}
            id="prev-word-btn"
            aria-label="Previous word"
          >
            <ChevronLeft size={15} /> Previous
          </button>
          <span className="word-counter" aria-live="polite">
            {currentIndex + 1} / {lesson.words.length}
          </span>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleNext}
            id="next-word-btn"
            aria-label={isLast ? 'Finish and take quiz' : 'Next word'}
          >
            {isLast ? 'Take Quiz 🏆' : 'Next'} <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </main>
  );
}
