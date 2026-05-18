// Text-to-Speech and Speech-to-Text using OpenAI (Premium) or Web Speech API (Free fallback)

export function getOpenAIKey() {
  return import.meta.env.VITE_OPENAI_API_KEY || localStorage.getItem('openai_api_key') || '';
}

export function setOpenAIKey(key) {
  localStorage.setItem('openai_api_key', key);
}

let currentAudio = null;

export async function speak(text, rate = 1, pitch = 1) {
  const apiKey = getOpenAIKey();

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  stopSpeaking(); // clear any native TTS

  // Use OpenAI High-Quality TTS if API key is provided
  if (apiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'tts-1',
          input: text,
          voice: 'nova', // 'nova', 'alloy', 'echo', 'fable', 'onyx', 'shimmer'
          speed: rate
        })
      });

      if (!res.ok) throw new Error('OpenAI TTS failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      currentAudio = new Audio(url);
      
      return new Promise((resolve) => {
        currentAudio.onended = resolve;
        currentAudio.onerror = resolve;
        currentAudio.play();
      });
    } catch (err) {
      console.warn('OpenAI TTS failed, falling back to native TTS', err);
    }
  }

  // Fallback to Free Browser Native TTS
  return new Promise((resolve) => {
    if (!window.speechSynthesis) {
      console.warn('TTS not supported');
      resolve();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.lang = 'en-US';

    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en'))
      || voices.find(v => v.lang.startsWith('en-US'))
      || voices.find(v => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;

    utterance.onend = resolve;
    utterance.onerror = resolve;
    window.speechSynthesis.speak(utterance);
  });
}

export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

// Speech-to-Text
export function isSTTSupported() {
  const hasNative = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const hasAudioRecording = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  return hasNative || hasAudioRecording;
}

export function createRecognition(onResult, onEnd, onError) {
  const apiKey = getOpenAIKey();

  // 1. Use OpenAI Whisper if API key is provided
  if (apiKey && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    let stream = null;
    let recorder = null;
    let audioChunks = [];

    return {
      start: async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          recorder = new MediaRecorder(stream);
          audioChunks = [];

          recorder.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunks.push(e.data);
          };

          recorder.onstop = async () => {
            stream.getTracks().forEach(t => t.stop());
            
            if (audioChunks.length === 0) {
              onEnd && onEnd();
              return;
            }

            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            const formData = new FormData();
            formData.append('file', audioBlob, 'audio.webm');
            formData.append('model', 'whisper-1');

            try {
              const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${apiKey}` },
                body: formData
              });
              
              if (!res.ok) throw new Error(await res.text());
              const data = await res.json();
              if (data.text && data.text.trim()) {
                onResult(data.text.trim());
              }
            } catch (err) {
              console.error('Whisper STT error:', err);
              onError && onError(err);
            }
            onEnd && onEnd();
          };

          recorder.start();
        } catch (err) {
          console.error('Mic access error:', err);
          onError && onError(err);
          onEnd && onEnd();
        }
      },
      stop: () => {
        if (recorder && recorder.state !== 'inactive') {
          recorder.stop();
        }
      }
    };
  }

  // 2. Fallback to Free Browser Native STT
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.warn('Native STT not supported');
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    onResult(transcript);
  };

  recognition.onend = () => onEnd && onEnd();
  recognition.onerror = (e) => onError && onError(e.error);

  return recognition;
}
