# GATE Instructor

A focused chat assistant for GATE CS exam prep and 4th-year placement doubts, built with React + Vite + Tailwind on the frontend and a Gemini-powered serverless function on the backend.

It auto-tags every question with a subject (Trees, Sorting, OS Scheduling, Placement Prep, ...) and keeps a running sidebar of your history, organized by topic, saved locally in your browser.

## How it's structured

```
src/             React frontend (chat UI, sidebar)
api/chat.js      Vercel serverless function — the only place your Gemini API key is used
legacy/          Old CLI prototype, kept for reference, not part of the running app
```

The API key never reaches the browser. The frontend calls `/api/chat`, which runs server-side on Vercel and talks to Gemini from there.

## Local development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Add your Gemini API key. Copy `.env.example` to `.env` and fill it in:
   ```bash
   API_KEY=your_gemini_api_key_here
   ```
   Get a free key from [Google AI Studio](https://aistudio.google.com/app/apikey).

3. To run the frontend only (no working `/api/chat` calls):
   ```bash
   npm run dev
   ```

4. To run the full app, including the serverless function, use the Vercel CLI instead — this mirrors production locally:
   ```bash
   npm install -g vercel
   vercel dev
   ```
   This serves both the React app and `/api/chat` together, reading `API_KEY` from your `.env` file.

## Deploying to GitHub + Vercel (free)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "GATE Instructor"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
   Your `.env` file is gitignored, so your API key will **not** be pushed.

2. **Import the repo into Vercel**
   - Go to [vercel.com/new](https://vercel.com/new) and sign in with GitHub.
   - Import this repository. Vercel auto-detects the Vite framework — no build settings need to change.

3. **Add your API key as an environment variable**
   - In the Vercel project, go to **Settings → Environment Variables**.
   - Add a variable named `API_KEY` with your Gemini API key as the value.
   - Apply it to Production (and Preview/Development if you want those to work too).

4. **Deploy**
   - Click Deploy. Vercel will build the frontend and deploy `api/chat.js` as a serverless function automatically.
   - Every future push to `main` redeploys automatically.

This all fits comfortably within Vercel's free Hobby tier for a personal project like this.

## Notes on the system prompt

The instructor is instructed to only help with GATE CS topics and placement prep, and to reply rudely to anything else. You can adjust this behavior in `api/chat.js` by editing `SYSTEM_INSTRUCTION`.
