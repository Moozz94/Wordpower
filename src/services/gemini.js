import { GoogleGenerativeAI } from '@google/generative-ai';

let genAI = null;
let chatSession = null;

const ENV_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

export function initGemini(apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
}

export function getApiKey() {
  // localStorage override takes priority (user can paste a different key in Settings)
  return localStorage.getItem('gemini_api_key') || ENV_KEY;
}

export function setApiKey(key) {
  localStorage.setItem('gemini_api_key', key);
  initGemini(key);
}

// Auto-init from .env so AI Chat works without visiting Settings
const _startupKey = getApiKey();
if (_startupKey) initGemini(_startupKey);

const SYSTEM_PROMPT = `You are an expert English tutor and IELTS examiner named "WordPower AI". Your role:
1. Help users practice English conversation naturally
2. Gently correct grammar and vocabulary mistakes
3. Introduce advanced vocabulary from "Word Power Made Easy" by Norman Lewis
4. Give IELTS-style speaking feedback (fluency, vocabulary, grammar, pronunciation tips)
5. Keep responses concise (2-4 sentences usually) to maintain natural conversation flow
6. If the user uses a word incorrectly, explain the correct usage
7. Encourage users to use new vocabulary words in context
Be friendly, encouraging, and supportive. Use simple language to explain complex words.`;

export async function startChat(context = '') {
  const key = getApiKey();
  if (!key) throw new Error('API key not set');
  if (!genAI) initGemini(key);

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const systemInstruction = SYSTEM_PROMPT + (context ? `\n\nContext: ${context}` : '');

  chatSession = model.startChat({
    history: [
      { role: 'user', parts: [{ text: 'Start the conversation. Greet me and ask me a question to practice my English.' }] },
      { role: 'model', parts: [{ text: "Hello! 👋 Welcome to your English practice session! I'm your WordPower AI tutor. Let's have a great conversation today. Tell me — what's something interesting that happened to you recently?" }] }
    ],
    systemInstruction,
  });

  return "Hello! 👋 Welcome to your English practice session! I'm your WordPower AI tutor. Let's have a great conversation today. Tell me — what's something interesting that happened to you recently?";
}

export async function sendMessage(message) {
  if (!chatSession) throw new Error('Chat not started');
  try {
    const result = await chatSession.sendMessage(message);
    return result.response.text();
  } catch (error) {
    console.error('Gemini error:', error);
    throw error;
  }
}

export async function getQuizFeedback(question, userAnswer, correctAnswer) {
  const key = getApiKey();
  if (!key) return null;
  if (!genAI) initGemini(key);

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const prompt = `The user was asked: "${question}". They answered: "${userAnswer}". The correct answer is: "${correctAnswer}". Give a brief (1-2 sentence) explanation of why the correct answer is right, and a memory tip.`;

  const result = await model.generateContent(prompt);
  return result.response.text();
}
