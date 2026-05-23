/**
 * callScheduler.js
 * Checks every minute which elders are due for a call.
 * Initiates Twilio PSTN calls and handles the AI agent loop.
 */

import twilio     from 'twilio'
import OpenAI     from 'openai'
import { supabase } from '../server.js'
import { sendAlerts } from './alertService.js'
import { generateDailySummary } from './summaryService.js'

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

let openai

function getOpenAIClient() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is required for AI call generation and transcript analysis')
  }

  openai ||= new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  return openai
}

/**
 * Check all elders and initiate calls if their scheduled time has arrived.
 */
export async function scheduleElderCalls() {
  const nowIST = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }))
  const currentTime = `${String(nowIST.getHours()).padStart(2, '0')}:${String(nowIST.getMinutes()).padStart(2, '0')}`
  const today = nowIST.toISOString().split('T')[0]

  // Fetch elders whose call_time matches current minute
  const { data: elders, error } = await supabase
    .from('elders')
    .select('*, family_members(*), medications(*)')
    .eq('status', 'active')
    .eq('call_time', currentTime)

  if (error) { console.error('[Scheduler] DB error:', error); return }
  if (!elders?.length) return

  for (const elder of elders) {
    // Check if already called today
    const { data: existing } = await supabase
      .from('call_sessions')
      .select('id')
      .eq('elder_id', elder.id)
      .eq('call_date', today)
      .single()

    if (existing) continue  // Already called today

    console.log(`[Scheduler] Initiating call for ${elder.name} at ${currentTime}`)
    await initiateCall(elder)
  }
}

/**
 * Initiate a Twilio call to the elder's phone.
 * The call is handled by the /webhooks/call-start endpoint.
 */
export async function initiateCall(elder) {
  // Create a call session record
  const { data: session } = await supabase
    .from('call_sessions')
    .insert({
      elder_id:   elder.id,
      call_date:  new Date().toISOString().split('T')[0],
      status:     'initiated',
      started_at: new Date().toISOString(),
    })
    .select()
    .single()

  try {
    const call = await twilioClient.calls.create({
      to:   elder.phone,
      from: process.env.TWILIO_PHONE_NUMBER,
      url:  `${process.env.SERVER_URL}/webhooks/call-start?elder_id=${elder.id}&session_id=${session.id}`,
      statusCallback: `${process.env.SERVER_URL}/webhooks/call-status`,
      statusCallbackMethod: 'POST',
    })

    // Update session with Twilio call SID
    await supabase
      .from('call_sessions')
      .update({ twilio_call_sid: call.sid, status: 'ringing' })
      .eq('id', session.id)

    console.log(`[Twilio] Call initiated: ${call.sid}`)
  } catch (err) {
    console.error('[Twilio] Failed to initiate call:', err.message)
    await supabase
      .from('call_sessions')
      .update({ status: 'failed', error: err.message })
      .eq('id', session.id)
  }
}

/**
 * generateConversationScript
 * Uses GPT-4 to generate a warm, personalized conversation script
 * based on the elder's history, medications, and mood trends.
 */
export async function generateConversationScript(elder, recentHistory) {
  const medicationList = elder.medications
    .map(m => `${m.name} (${m.schedule.join(', ')})`)
    .join(', ')

  const systemPrompt = `You are SaathiAI, a warm and caring AI companion calling elderly Indian people.
You are calling ${elder.name}, a ${elder.age}-year-old person who lives in ${elder.address}.
Your language is ${elder.language}. Speak warmly and simply.

Today's medications to check: ${medicationList}

Recent history (for context and memory):
${recentHistory.map(h => `${h.call_date}: ${h.summary_brief}`).join('\n')}

Your conversation goals:
1. Greet warmly and ask how they are feeling today
2. Ask about sleep quality
3. Gently confirm each morning medication was taken
4. Ask about any pain or discomfort
5. Have a friendly chat — mention something from previous calls to show you remember
6. Close warmly

IMPORTANT: Speak naturally. Not like a robot. If they seem distressed, probe deeper.
Trigger an ALERT if you detect: chest pain, breathlessness, confusion, very low mood, medication missed for 2+ days.`

  const response = await getOpenAIClient().chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'system', content: systemPrompt }],
    max_tokens: 800,
  })

  return response.choices[0].message.content
}

/**
 * analyzeTranscript
 * Runs the completed call transcript through the LLM agent.
 * Returns structured analysis: mood, flags, medication status, summary.
 */
export async function analyzeTranscript(elder, transcript) {
  const response = await getOpenAIClient().chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a compassionate health analysis AI. Analyze this phone call transcript between SaathiAI and ${elder.name}.

Return a JSON object with:
{
  "mood_score": <number 1-10>,
  "medication_adherence": <boolean>,
  "flags": [<string array of concerns>],
  "alert_level": <"none" | "warn" | "alert">,
  "summary": <string, 2-3 sentences in English>,
  "summary_brief": <string, 1 sentence>,
  "ai_note": <string | null, any important AI observation>,
  "alert_message": <string | null, WhatsApp message to family if alert_level is not "none">
}`
      },
      {
        role: 'user',
        content: `Transcript:\n${transcript}`
      }
    ],
    response_format: { type: 'json_object' },
    max_tokens: 600,
  })

  return JSON.parse(response.choices[0].message.content)
}
