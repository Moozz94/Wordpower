const STORAGE_KEY = 'wordpower_progress';

function getAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch { return {}; }
}

function save(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function getProgress() {
  const data = getAll();
  return {
    completedLessons: data.completedLessons || [],
    wordsMastered: data.wordsMastered || [],
    quizScores: data.quizScores || [],
    streak: data.streak || 0,
    lastActiveDate: data.lastActiveDate || null,
    totalConversations: data.totalConversations || 0,
    xp: data.xp || 0,
  };
}

export function completeLesson(lessonId) {
  const data = getAll();
  if (!data.completedLessons) data.completedLessons = [];
  if (!data.completedLessons.includes(lessonId)) {
    data.completedLessons.push(lessonId);
    data.xp = (data.xp || 0) + 50;
  }
  updateStreak(data);
  save(data);
}

export function masterWord(word) {
  const data = getAll();
  if (!data.wordsMastered) data.wordsMastered = [];
  if (!data.wordsMastered.includes(word)) {
    data.wordsMastered.push(word);
    data.xp = (data.xp || 0) + 10;
  }
  save(data);
}

export function saveQuizScore(lessonId, score, total) {
  const data = getAll();
  if (!data.quizScores) data.quizScores = [];
  data.quizScores.push({ lessonId, score, total, date: new Date().toISOString() });
  data.xp = (data.xp || 0) + score * 5;
  updateStreak(data);
  save(data);
}

export function incrementConversations() {
  const data = getAll();
  data.totalConversations = (data.totalConversations || 0) + 1;
  data.xp = (data.xp || 0) + 20;
  updateStreak(data);
  save(data);
}

function updateStreak(data) {
  const today = new Date().toDateString();
  const last = data.lastActiveDate;
  if (last === today) return;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  if (last === yesterday) {
    data.streak = (data.streak || 0) + 1;
  } else if (last !== today) {
    data.streak = 1;
  }
  data.lastActiveDate = today;
}

export function resetProgress() {
  localStorage.removeItem(STORAGE_KEY);
}
