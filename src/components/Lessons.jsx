import { useNavigate } from 'react-router-dom';
import { lessons } from '../data/lessons';
import { getProgress } from '../services/progress';
import { ArrowRight, CheckCircle, BookOpen } from 'lucide-react';

export default function Lessons() {
  const navigate = useNavigate();
  const progress = getProgress();

  return (
    <main className="page container animate-in" id="lessons-page">
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ marginBottom: 8 }}>Vocabulary Lessons</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Master powerful words organized by theme — based on Norman Lewis's <em>Word Power Made Easy</em>
        </p>
      </div>

      <div className="grid grid-2" role="list" aria-label="Vocabulary lessons">
        {lessons.map((lesson, idx) => {
          const completed = progress.completedLessons.includes(lesson.id);
          const mastered = lesson.words.filter(w => progress.wordsMastered.includes(w.word)).length;
          const pct = Math.round((mastered / lesson.words.length) * 100);

          return (
            <div
              key={lesson.id}
              className="card lesson-card"
              onClick={() => navigate(`/lessons/${lesson.id}`)}
              role="listitem"
              id={`lesson-card-${lesson.id}`}
              tabIndex={0}
              aria-label={`${lesson.title} lesson — ${pct}% complete`}
              onKeyDown={e => e.key === 'Enter' && navigate(`/lessons/${lesson.id}`)}
              style={{ animationDelay: `${idx * 0.06}s` }}
            >
              <div className="flex-between" style={{ marginBottom: 14 }}>
                <div
                  className="lesson-icon"
                  style={{ background: `${lesson.color}22`, fontSize: '1.4rem' }}
                  aria-hidden="true"
                >
                  {lesson.icon}
                </div>
                {completed && (
                  <span className="badge badge-success">
                    <CheckCircle size={11} /> Completed
                  </span>
                )}
              </div>

              <h3 style={{ marginBottom: 6 }}>{lesson.title}</h3>
              <p style={{ fontSize: '.83rem', color: 'var(--text-secondary)', marginBottom: 16, lineHeight: 1.6 }}>
                {lesson.description}
              </p>

              <div className="progress-bar" style={{ marginBottom: 8 }}>
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex-between">
                <span style={{ fontSize: '.78rem', color: 'var(--text-muted)' }}>
                  {mastered}/{lesson.words.length} words mastered
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-sm btn-secondary"
                    id={`quiz-btn-${lesson.id}`}
                    onClick={e => { e.stopPropagation(); navigate(`/quiz/${lesson.id}`); }}
                    aria-label={`Take quiz for ${lesson.title}`}
                  >
                    Quiz
                  </button>
                  <button
                    className="btn btn-sm btn-primary"
                    id={`learn-btn-${lesson.id}`}
                    onClick={e => { e.stopPropagation(); navigate(`/lessons/${lesson.id}`); }}
                    aria-label={`Learn ${lesson.title}`}
                  >
                    Learn <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
