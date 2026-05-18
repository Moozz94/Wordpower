# 📚 WordPower AI — Premium English Learning Platform

> An elegant, interactive, and AI-powered English vocabulary builder and conversation trainer. Based on the proven etymological methods of Norman Lewis's classic **"Word Power Made Easy"** and tailored for IELTS preparation.

🚀 **Live App:** [https://wordpower.vercel.app/](https://wordpower.vercel.app/)

---

## ✨ Features

### 🎨 Premium "Power Design" Interface
- **Gorgeous Aesthetics:** Built with a high-contrast dark theme using custom glassmorphism effects, harmonized colors, and elegant typography (Playfair Display & Inter).
- **Smooth Micro-Animations:** Staggered fade-in layouts, floating cards, glowing progress indicators, and active-state hover effects that make the platform feel alive.
- **100% Mobile Responsive:** Re-engineered navigation with a custom full-screen mobile hamburger overlay and responsive layout grids.
- **Accessible & Standardized:** Complete keyboard accessibility support (`onKeyDown` events), semantic HTML5 tags, and robust ARIA roles.

### 📖 Themed Vocabulary Modules
- Master over 500+ powerful English words categorized into 6 comprehensive thematic modules:
  1. **Personality Types** (Egoist, Altruist, Introvert, Egomaniac, etc.)
  2. **Medical Specialists** (Gynecologist, Pediatrician, Dermatologist, etc.)
  3. **Practitioners & Experts** (Psychologist, Orthodontist, Graphologist, etc.)
  4. **Speech & Expression** (Taciturn, Garrulous, Inarticulate, Voluble, etc.)
  5. **Insults & Criticism** (Sycophant, Iconoclast, Dilettante, Philistine, etc.)
  6. **Actions & Habits** (Condone, Placate, Equivocate, Vacillate, etc.)

### 🤖 Gemini 2.0 Flash AI Tutor
- **Free English Conversation:** Chat naturally about any topic while your AI tutor gently analyzes and corrects grammar, pronunciation, and vocabulary mistakes.
- **IELTS Speaking Simulation:** Practice realistic speaking exams with an AI IELTS examiner covering authentic speaking prompts.
- **Etymological Insights:** Get instant, smart breakdown explanations for your vocabulary quiz answers using etymological roots.

### 🎙️ Smart Speech & Voice Integration
- **Text-to-Speech (TTS):** Professional, browser-native pronunciation playback for every single vocabulary word and AI conversation bubble.
- **Speech-to-Text (STT):** Speak directly into your microphone to chat with the AI tutor for true verbal IELTS practice.

### 📊 Progress & Gamification Stats
- Track your learning journey with dynamic visual stats:
  - **Day Streak** tracking.
  - **Words Mastered** counts.
  - **XP & Lessons Completed** tallies.
  - Interactive **A/B/C/D Quizzes** with immediate visual correctness states.

---

## 🛠️ Technology Stack

- **Frontend:** React 19, Vite, Tailwind CSS (Custom Inline CSS Utility Architecture)
- **Database & Auth:** Firebase (Google Authentication)
- **AI Core:** Google Gemini AI API (`@google/generative-ai`)
- **Icons:** Lucide React

---

## 🚀 Local Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Moozz94/Wordpower.git
   cd Wordpower
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create a `.env` file in the root directory:**
   ```env
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_sender_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id

   # Get your free key from: https://aistudio.google.com/app/apikey
   VITE_GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Start the local development server:**
   ```bash
   npm run dev
   ```

---

## 🛡️ License

Distributed under the MIT License. See `LICENSE` for more information.
