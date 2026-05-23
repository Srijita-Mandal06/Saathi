# 🌼 SaathiAI — Elder Care Companion

> *"Someone who calls, listens, and cares — every single day."*

An autonomous AI companion that calls elderly people on their regular phone, has a natural conversation in Bengali/Hindi/English, checks on health and medications, and instantly alerts family members if something seems wrong.

**No smartphone. No app. No tech skills needed on the elder's side.**

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | Supabase (PostgreSQL) |
| Voice Calls | Twilio (PSTN) |
| Speech-to-Text | Twilio Speech / OpenAI Whisper |
| AI Agent | GPT-4o (conversation + analysis) |
| TTS Voice | Twilio Polly (Indian accents) |
| Alerts | Twilio WhatsApp + SMS |

---

## Project Structure

```
saathai/
├── src/
│   ├── components/
│   │   └── Sidebar.jsx          # Navigation sidebar
│   ├── pages/
│   │   ├── Dashboard.jsx        # Main overview with mood chart
│   │   ├── CallHistory.jsx      # All past calls with transcripts
│   │   ├── Alerts.jsx           # Emergency alerts management
│   │   ├── ElderProfile.jsx     # Elder setup and configuration
│   │   ├── Medications.jsx      # Medicine tracking and adherence
│   │   └── Settings.jsx         # Notification and call settings
│   ├── lib/
│   │   └── supabase.js          # Supabase client + mock data
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
└── tailwind.config.js

saathai-backend/
├── routes/
│   ├── elders.js                # CRUD for elder profiles
│   ├── calls.js                 # Call history API
│   ├── alerts.js                # Alerts API
│   └── webhooks.js              # Twilio call flow webhooks
├── services/
│   ├── callScheduler.js         # Cron + call initiation + AI agent
│   ├── alertService.js          # WhatsApp/SMS alert dispatch
│   └── summaryService.js        # Daily summary generation
├── server.js                    # Express app + cron setup
├── schema.sql                   # Supabase database schema
└── .env.example                 # Environment variables template
```

---

## Quick Start

### 1. Frontend

```bash
cd saathai
npm install
cp .env.example .env.local   # Add your Supabase keys
npm run dev
# → http://localhost:5173
```

### 2. Backend

```bash
cd saathai-backend
npm install
cp .env.example .env         # Fill in all keys
npm run dev
# → http://localhost:3001
```

### 3. Database Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run `schema.sql`
3. Copy your project URL and service key to `.env`

### 4. Twilio Setup (for real calls)

1. Create Twilio account at [twilio.com](https://twilio.com)
2. Buy an Indian DID phone number
3. For local dev, use `ngrok` to expose your backend:
   ```bash
   ngrok http 3001
   # Copy the https URL to SERVER_URL in .env
   ```
4. Set Twilio webhook URL to `https://your-ngrok.io/webhooks/call-start`

---

## How the AI Call Works

```
1. Cron job fires every minute
   ↓
2. Checks Supabase for elders whose call_time = now
   ↓
3. Twilio initiates PSTN call to elder's regular phone
   ↓
4. Elder answers → AI greets in Bengali/Hindi/English
   ↓
5. Each speech turn → GPT-4o generates next response
   ↓
6. Call ends → full transcript assembled
   ↓
7. GPT-4o analyzes: mood score, medication, flags, concerns
   ↓
8. Daily summary stored in Supabase
   ↓
9. If concern detected → WhatsApp + SMS to family within 2 min
```

---

## Demo Mode

The frontend runs fully with mock data — no backend needed for the hackathon demo.

All mock data is in `src/lib/supabase.js`. The dashboard, charts, call history, and all UI components work without any API connection.

---

## Key Features

- **Zero tech barrier** — Works on any ₹500 keypad phone
- **Generative conversations** — Not an IVR menu; GPT generates unique dialogue daily
- **Long-term memory** — AI references past conversations naturally
- **Multi-language** — Bengali, Hindi, English (expandable)
- **Smart alerting** — AI explains *why* it flagged something, in natural language
- **Medication tracking** — Confirms each scheduled medicine during call
- **Mood trending** — 7-day mood charts from AI analysis
- **18-day streaks** — Positive reinforcement for consistent check-ins

---

## Business Model

| Plan | Price | Includes |
|------|-------|----------|
| Family | ₹399/month | 1 elder, 2 contacts, daily calls |
| Premium | ₹699/month | 2 elders, 5 contacts, priority alerts |
| NRI | $9.99/month | International family support |

---

*Built with ❤️ for India's 138 million elderly — and the families who love them.*
