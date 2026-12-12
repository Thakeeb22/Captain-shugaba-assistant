# Captain Awwal Musa Shugaba — AI Information Assistant

Official AI-powered public information assistant for **Captain Awwal Musa Shugaba** (Unguwar Mu'azu, Kaduna State, Nigeria).

## Overview

- **Frontend**: React, TypeScript, Tailwind CSS, Lucide icons
- **Backend**: Node.js, Express.js, TypeScript (`server.ts`)
- **AI Engine**: Server-side Google Gemini API (`@google/genai` SDK, `gemini-4-hydrogen`) supporting English and Hausa
- **Knowledge Storage**: Single `knowledge.json` file in the project root read directly by the backend

## Knowledge File (`knowledge.json`)

All approved public information (profile, biography, activities, public engagements, programmes, achievements, news, announcements, contact details, and FAQs) lives in `knowledge.json`.

> Note: Initial sample records are clearly marked as **DEMO DATA** placeholders. Update `knowledge.json` directly with verified details before deploying.

## Setup & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (`.env` from `.env.example`):
   Set `GEMINI_API_KEY` (automatically provided via Settings > Secrets in AI Studio).

3. Run in development:
   ```bash
   npm run dev
   ```
   Opens at `http://localhost:3000`.

4. Build and run for production:
   ```bash
   npm run build
   npm start
   ```

## API Endpoints

- `GET /api/health` — Health check
- `GET /api/knowledge` — Returns published records from `knowledge.json`
- `POST /api/chat` — Sends the visitor's question, conversation history, and `knowledge.json` content to Gemini
