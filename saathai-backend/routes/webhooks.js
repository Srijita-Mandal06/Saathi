/**
 * webhooks.js
 * Twilio calls these endpoints during and after phone calls.
 *
 * Flow:
 *  1. /call-start     — Returns TwiML to greet and start recording
 *  2. /transcription  — Receives Whisper transcription of each speech segment
 *  3. /call-status    — Called when call ends; triggers analysis pipeline
 */

import { Router }  from 'express'
import twilio      from 'twilio'
import OpenAI      from 'openai'
import { supabase } from '../server.js'
import { analyzeTranscript, generateConversationScript } from '../services/callScheduler.js'
import { generateDailySummary, getRecentHistory }        from '../services/summaryService.js'
import { sendAlerts }                                    from '../services/alertService.js'

const router = Router()
const VoiceResponse = twilio.twiml.VoiceResponse

let openai

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is required for AI webhook responses')
  }

  openai ||= new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return openai
}

/**
 * POST /webhooks/call-start
 * Called by Twilio when elder answers the phone.
 * Returns TwiML with opening greeting + starts streaming transcription.
 */
router.post('/call-start', async (req, res) => {
  const { elder_id, session_id } = req.query
  const twiml = new VoiceResponse()

  // Fetch elder details
  const { data: elder } = await supabase
    .from('elders')
    .select('*, medications(*)')
    .eq('id', elder_id)
    .single()

  if (!elder) {
    twiml.say({ language: 'en-IN', voice: 'Polly.Aditi' }, 'Hello, I could not find your profile. Please contact support.')
    return res.type('text/xml').send(twiml.toString())
  }

  // Greeting in Bengali/Hindi/English based on preference
  const greetings = {
    Bengali: `নমস্কার! আমি সাথী। আপনার সাথে কথা বলতে পেরে খুব ভালো লাগছে।`,
    Hindi:   `नमस्ते! मैं साथी हूँ। आपसे बात करके बहुत अच्छा लगा।`,
    English: `Hello! I'm Saathi, your daily companion. How are you feeling today?`,
  }

  const greeting = greetings[elder.language] || greetings.English

  // Use ElevenLabs TTS via Twilio Media Streams or Twilio's Polly
  twiml.say({
    language: elder.language === 'Bengali' ? 'bn-IN' : elder.language === 'Hindi' ? 'hi-IN' : 'en-IN',
    voice: elder.language === 'Bengali' ? 'Polly.Aditi' : 'Polly.Aditi',
  }, greeting)

  // Gather elder's response with speech recognition
  const gather = twiml.gather({
    input: 'speech',
    language: elder.language === 'Bengali' ? 'bn-IN' : elder.language === 'Hindi' ? 'hi-IN' : 'en-IN',
    speechTimeout: 'auto',
    action: `/webhooks/handle-response?elder_id=${elder_id}&session_id=${session_id}&turn=1`,
    method: 'POST',
  })

  // Record the full call for transcription
  twiml.record({
    transcribe: true,
    transcribeCallback: `/webhooks/transcription?session_id=${session_id}`,
    maxLength: 600,
    playBeep: false,
  })

  // Update session status
  await supabase
    .from('call_sessions')
    .update({ status: 'in_progress', elder_answered_at: new Date().toISOString() })
    .eq('id', session_id)

  res.type('text/xml').send(twiml.toString())
})

/**
 * POST /webhooks/handle-response
 * Called after each of the elder's speech inputs.
 * Uses GPT to generate the next AI response dynamically.
 */
router.post('/handle-response', async (req, res) => {
  const { elder_id, session_id, turn } = req.query
  const speechResult = req.body.SpeechResult || ''
  const twiml = new VoiceResponse()

  // Append to transcript
  await supabase.from('call_transcripts').insert({
    session_id,
    speaker: 'elder',
    content: speechResult,
    turn: parseInt(turn),
    created_at: new Date().toISOString(),
  })

  // Fetch context
  const { data: elder } = await supabase
    .from('elders')
    .select('*, medications(*)')
    .eq('id', elder_id)
    .single()

  const { data: previousTurns } = await supabase
    .from('call_transcripts')
    .select('speaker, content, turn')
    .eq('session_id', session_id)
    .order('turn')

  // Build conversation for GPT
  const conversationHistory = previousTurns.map(t => ({
    role: t.speaker === 'ai' ? 'assistant' : 'user',
    content: t.content,
  }))

  // Ask GPT for next response
  const completion = await getOpenAIClient().chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are SaathiAI, a warm caring companion calling ${elder.name}. 
Language: ${elder.language}. Keep responses SHORT (1-2 sentences).
Medications to check: ${elder.medications.map(m => m.name).join(', ')}.
Turn ${turn} of the conversation. After turn 6-8, wrap up warmly and say goodbye.
If you detect any health concern, STILL complete the conversation normally — analysis happens after.`,
      },
      ...conversationHistory,
    ],
    max_tokens: 150,
  })

  const aiResponse = completion.choices[0].message.content

  // Save AI turn
  await supabase.from('call_transcripts').insert({
    session_id,
    speaker: 'ai',
    content: aiResponse,
    turn: parseInt(turn) + 1,
    created_at: new Date().toISOString(),
  })

  const currentTurn = parseInt(turn)

  if (currentTurn >= 8 || aiResponse.toLowerCase().includes('goodbye') || aiResponse.toLowerCase().includes('বিদায়')) {
    // End call
    twiml.say({ language: 'en-IN', voice: 'Polly.Aditi' }, aiResponse)
    twiml.hangup()
  } else {
    // Continue gathering
    const gather = twiml.gather({
      input: 'speech',
      language: elder.language === 'Bengali' ? 'bn-IN' : 'en-IN',
      speechTimeout: 'auto',
      action: `/webhooks/handle-response?elder_id=${elder_id}&session_id=${session_id}&turn=${currentTurn + 2}`,
      method: 'POST',
    })
    gather.say({ language: 'en-IN', voice: 'Polly.Aditi' }, aiResponse)
  }

  res.type('text/xml').send(twiml.toString())
})

/**
 * POST /webhooks/call-status
 * Called when the call ends. Triggers the full analysis pipeline.
 */
router.post('/call-status', async (req, res) => {
  const { CallSid, CallStatus, CallDuration } = req.body

  // Find session by Twilio call SID
  const { data: session } = await supabase
    .from('call_sessions')
    .select('*, elders(*)')
    .eq('twilio_call_sid', CallSid)
    .single()

  if (!session) return res.sendStatus(200)

  // Update session with final status
  await supabase
    .from('call_sessions')
    .update({
      status: CallStatus === 'completed' ? 'completed' : 'failed',
      duration_minutes: Math.ceil(parseInt(CallDuration) / 60) || 0,
      ended_at: new Date().toISOString(),
    })
    .eq('id', session.id)

  if (CallStatus === 'completed') {
    // Fetch full transcript
    const { data: turns } = await supabase
      .from('call_transcripts')
      .select('speaker, content')
      .eq('session_id', session.id)
      .order('turn')

    const fullTranscript = turns
      .map(t => `${t.speaker === 'ai' ? 'SaathiAI' : session.elders.name}: ${t.content}`)
      .join('\n')

    // Run AI analysis
    const analysis = await analyzeTranscript(session.elders, fullTranscript)

    // Store summary
    await generateDailySummary({
      elder:    session.elders,
      session,
      transcript: fullTranscript,
      analysis,
    })

    // Send alerts if needed
    if (analysis.alert_level !== 'none') {
      await sendAlerts({ elder: session.elders, analysis, sessionId: session.id })
    }

    console.log(`[Webhook] Call completed for ${session.elders.name}. Mood: ${analysis.mood_score}/10, Flags: ${analysis.flags.length}`)
  }

  res.sendStatus(200)
})

/**
 * POST /webhooks/transcription
 * Receives full call transcription from Twilio (backup/archival).
 */
router.post('/transcription', async (req, res) => {
  const { session_id } = req.query
  const { TranscriptionText } = req.body

  if (TranscriptionText && session_id) {
    await supabase
      .from('call_sessions')
      .update({ full_transcription: TranscriptionText })
      .eq('id', session_id)
  }

  res.sendStatus(200)
})

export default router
