import { useState, useMemo, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { lessons } from '../data/lessons';
import { saveQuizScore, masterWord } from '../services/progress';
import { speak } from '../services/speech';
import { ArrowLeft, CheckCircle, XCircle, ArrowRight, RotateCcw, Trophy, Volume2 } from 'lucide-react';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateQuestions(words) {
  return shuffle(words).map(w => {
    const types = ['definition', 'sentence'];
    // Include spelling mode if TTS is broadly available
    if (window.speechSynthesis) types.push('spelling');
    
    const type = types[Math.floor(Math.random() * types.length)];
    const others = words.filter(x => x.word !== w.word);

    if (type === 'sentence') {
      const regex = new RegExp(w.word, 'i');
      if (regex.test(w.example)) {
        const blankSentence = w.example.replace(regex, '_________');
        const wrongOptions = shuffle(others).slice(0, 3).map(x => x.word);
        return { type, word: w.word, sentence: blankSentence, correct: w.word, options: shuffle([w.word, ...wrongOptions]) };
      }
    }
    
    if (type === 'spelling') {
      return { type, word: w.word, correct: w.word.toLowerCase() };
    }

    // Fallback or default to definition
    const wrongOptions = shuffle(others).slice(0, 3).map(x => x.definition);
    return { type: 'definition', word: w.word, correct: w.definition, options: shuffle([w.definition, ...wrongOptions]) };
  });
}

const LETTERS = ['A', 'B', 'C', 'D'];

export default function Quiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const lesson = lessons.find(l => l.id === parseInt(id));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(() => lesson ? generateQuestions(lesson.words) : [], [id]);

  const [qi, setQi] = useState(0);
  const [selected, setSelected] = useState(null);
  const [spellingInput, setSpellingInput] = useState('');
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [done, setDone] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [scoreSaved, setScoreSaved] = useState(false);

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

  const q = questions[qi];
  const total = questions.length;

  const handleSelect = useCallback((opt) => {
    if (answered) return;
    setSelected(opt);
    setAnswered(true);
    
    let isCorrect = false;
    if (q.type === 'spelling') {
      isCorrect = opt.trim().toLowerCase() === q.correct;
    } else {
      isCorrect = opt === q.correct;
    }
    
    if (isCorrect) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      masterWord(q.word);
    }
  }, [answered, q]);

  const handleNext = useCallback(() => {
    if (qi + 1 >= total) {
      if (!scoreSaved) {
        saveQuizScore(lesson.id, scoreRef.current, total);
        setScoreSaved(true);
      }
      setDone(true);
    } else {
      setQi(i => i + 1);
      setSelected(null);
      setSpellingInput('');
      setAnswered(false);
    }
  }, [qi, total, lesson.id, scoreSaved]);

  const handleRetry = () => {
    scoreRef.current = 0;
    setQi(0);
    setSelected(null);
    setSpellingInput('');
    setScore(0);
    setDone(false);
    setAnswered(false);
    setScoreSaved(false);
  };

  if (done) {
    const pct = Math.round((score / total) * 100);
    const emoji = pct >= 80 ? '🎉' : pct >= 50 ? '👏' : '💪';
    const msg = pct >= 80 ? 'Excellent work!' : pct >= 50 ? 'Good effort!' : 'Keep practicing!';

    return (
      <div className="page container animate-in text-center" id="quiz-results" style={{ maxWidth: 520, margin: '0 auto' }}>
        <div style={{ fontSize: '4rem', marginBottom: 12, animation: 'float 2s ease-in-out infinite' }}>{emoji}</div>
        <h1 style={{ marginBottom: 6 }}>{msg}</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 28 }}>{lesson.title} — Quiz Complete</p>

        <div className="card" style={{ marginBottom: 28, padding: 32 }}>
          <div className="stat-value" style={{ fontSize: '3.5rem', marginBottom: 8 }}>{pct}%</div>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>{score} out of {total} correct</p>
          <div className="progress-bar" style={{ height: 10 }}>
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={handleRetry} id="quiz-retry">
            <RotateCcw size={15} /> Try Again
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/lessons')} id="quiz-back-lessons">
            More Lessons <ArrowRight size={15} />
          </button>
        </div>
      </div>
    );
  }

  const progressPct = ((qi) / total) * 100;

  return (
    <main className="page container animate-in" id="quiz-page">
      <button
        className="btn btn-secondary btn-sm"
        onClick={() => navigate(`/lessons/${lesson.id}`)}
        style={{ marginBottom: 24 }}
        id="quiz-back"
      >
        <ArrowLeft size={15} /> Back
      </button>

      <div style={{ maxWidth: 620, margin: '0 auto' }}>
        {/* Header */}
        <div className="flex-between" style={{ marginBottom: 8 }}>
          <span className="badge badge-accent">{lesson.icon} {lesson.title}</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '.85rem' }} aria-live="polite">
            {qi + 1} / {total}
          </span>
        </div>
        <div className="progress-bar" style={{ marginBottom: 32 }}>
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {/* Question Header */}
        <div className="card" style={{ marginBottom: 20, padding: 28 }}>
          {q.type === 'definition' && (
            <>
              <p style={{ color: 'var(--text-muted)', fontSize: '.8rem', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.06em' }}>
                What does this word mean?
              </p>
              <h2 aria-label={`What does ${q.word} mean?`}>
                <span style={{ color: 'var(--accent)' }}>"{q.word}"</span>
              </h2>
            </>
          )}

          {q.type === 'sentence' && (
            <>
              <p style={{ color: 'var(--text-muted)', fontSize: '.8rem', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.06em' }}>
                Fill in the blank
              </p>
              <h3 style={{ lineHeight: 1.5 }}>
                {q.sentence}
              </h3>
            </>
          )}

          {q.type === 'spelling' && (
            <>
              <p style={{ color: 'var(--text-muted)', fontSize: '.8rem', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.06em' }}>
                Spelling Bee — Listen and Type
              </p>
              <button 
                className="btn btn-secondary" 
                onClick={() => speak(q.word)}
                style={{ marginBottom: 12 }}
              >
                <Volume2 size={16} /> Listen to Word
              </button>
              {answered && (
                <div style={{ marginTop: 10, fontSize: '1.2rem', color: spellingInput.trim().toLowerCase() === q.correct ? 'var(--success)' : 'var(--rose)' }}>
                  Correct spelling: <strong>{q.word}</strong>
                </div>
              )}
            </>
          )}
        </div>

        {/* Options / Input */}
        <div role="group" aria-label="Answer options">
          {q.type === 'spelling' ? (
            <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
              <input 
                type="text"
                className="input"
                value={spellingInput}
                onChange={e => setSpellingInput(e.target.value)}
                disabled={answered}
                placeholder="Type the word you hear..."
                style={{ fontSize: '1.1rem', padding: '16px' }}
                onKeyDown={e => {
                  if (e.key === 'Enter' && spellingInput.trim()) {
                    handleSelect(spellingInput);
                  }
                }}
              />
              {!answered && (
                <button 
                  className="btn btn-primary"
                  onClick={() => handleSelect(spellingInput)}
                  disabled={!spellingInput.trim()}
                >
                  Submit Spelling
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {q.options.map((opt, i) => {
                let cls = 'quiz-option';
                if (answered) {
                  if (opt === q.correct) cls += ' correct';
                  else if (opt === selected) cls += ' wrong';
                } else if (opt === selected) cls += ' selected';

                return (
                  <button
                    key={i}
                    className={cls}
                    onClick={() => handleSelect(opt)}
                    disabled={answered}
                    id={`quiz-option-${i}`}
                    aria-label={`Option ${LETTERS[i]}: ${opt}`}
                    aria-pressed={selected === opt}
                  >
                    <span className="option-letter">{LETTERS[i]}</span>
                    <span style={{ flex: 1 }}>{opt}</span>
                    {answered && opt === q.correct && <CheckCircle size={18} color="var(--success)" aria-hidden />}
                    {answered && opt === selected && opt !== q.correct && <XCircle size={18} color="var(--rose)" aria-hidden />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {answered && (
          <div style={{ marginTop: 24, textAlign: 'center' }} className="animate-in">
            <button
              className="btn btn-primary"
              onClick={handleNext}
              id="quiz-next"
              aria-label={qi + 1 >= total ? 'See your results' : 'Next question'}
            >
              {qi + 1 >= total ? <><Trophy size={15} /> See Results</> : <>Next <ArrowRight size={15} /></>}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
