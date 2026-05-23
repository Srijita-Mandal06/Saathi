/**
 * SaathiAI — Backend Server
 * Express + Node.js + Supabase
 *
 * Responsibilities:
 *  - Schedule and initiate daily PSTN calls via Twilio
 *  - Stream call audio through Whisper for real-time transcription
 *  - Run LLM agent loop to analyze conversation
 *  - Trigger WhatsApp/SMS alerts when concerns are detected
 *  - Store call summaries and health data in Supabase
 */

import 'dotenv/config'
import express       from 'express'
import cors          from 'cors'
import cron          from 'node-cron'
import { createClient } from '@supabase/supabase-js'

import elderRoutes   from './routes/elders.js'
import callRoutes    from './routes/calls.js'
import alertRoutes   from './routes/alerts.js'
import webhookRoutes from './routes/webhooks.js'
import testCallRoutes from './routes/testCalls.js'
import { scheduleElderCalls } from './services/callScheduler.js'

const app  = express()
const PORT = process.env.PORT || 3001
const allowedOrigins = new Set([
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://127.0.0.1:5175',
])

// ─── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true)
    return callback(new Error(`CORS blocked origin: ${origin}`))
  },
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true })) // Required for Twilio webhooks

// ─── Database ────────────────────────────────────────────────────────────────
export const isSupabaseConfigured = Boolean(
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY
)

export const supabase = isSupabaseConfigured
  ? createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY   // Use service key on backend (not anon)
    )
  : null

function requireSupabase(req, res, next) {
  if (!isSupabaseConfigured) {
    return res.status(503).json({
      error: 'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_KEY in the backend environment.',
    })
  }

  next()
}

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/elders',   requireSupabase, elderRoutes)
app.use('/api/calls',    requireSupabase, callRoutes)
app.use('/api/alerts',   requireSupabase, alertRoutes)
app.use('/api/test-call', testCallRoutes)
app.use('/webhooks',     requireSupabase, webhookRoutes)   // Twilio posts here during calls

app.get('/', (req, res) => {
  res.type('html').send(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>SaathiAI Backend</title>
        <style>
          body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            font-family: Arial, sans-serif;
            background: #faf6ee;
            color: #2c1a0e;
          }
          main {
            max-width: 560px;
            padding: 32px;
          }
          h1 { margin: 0 0 12px; }
          p { line-height: 1.5; }
          code {
            background: #fff;
            border: 1px solid #eadfca;
            border-radius: 6px;
            padding: 2px 6px;
          }
          a { color: #b7791f; font-weight: 700; }
        </style>
      </head>
      <body>
        <main>
          <h1>SaathiAI Backend is running</h1>
          <p>This is the API server. Open the frontend app at <a href="http://localhost:5173">http://localhost:5173</a>.</p>
          <p>Health check: <code>/api/health</code></p>
        </main>
      </body>
    </html>
  `)
})

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SaathiAI Backend', timestamp: new Date().toISOString() })
})

// ─── Cron: Schedule daily calls ─────────────────────────────────────────────
// Every minute, check if any elder is due for their daily call
if (isSupabaseConfigured) {
  cron.schedule('* * * * *', async () => {
    try {
      await scheduleElderCalls()
    } catch (err) {
      console.error('[Cron] Call scheduler error:', err.message)
    }
  })
} else {
  console.warn('[Cron] Disabled call scheduler until Supabase is configured')
}

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🌼 SaathiAI Backend running on http://localhost:${PORT}`)
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`   Supabase:    ${process.env.SUPABASE_URL ? '✓ Connected' : '✗ Missing SUPABASE_URL'}`)
  console.log(`   Twilio:      ${process.env.TWILIO_ACCOUNT_SID ? '✓ Configured' : '✗ Missing credentials'}`)
  console.log(`   OpenAI:      ${process.env.OPENAI_API_KEY ? '✓ Configured' : '✗ Missing API key'}\n`)
})
