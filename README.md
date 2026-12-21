# AIRVISION (core build)
1. Install Node.js 18 or newer.
2. In this folder: `npm install`
3. For AI recognition: copy `.env.example` to `.env` and add a key from console.groq.com
4. `npm start`, then open http://localhost:3000 in Chrome or Edge.

Internet is needed for hand tracking, AI and reference images.
If recognition reports a model error, set GROQ_MODEL to a current vision model.

AI Studio needs OPENAI_API_KEY in .env (paid). Accounts and cloud sync are not included.
