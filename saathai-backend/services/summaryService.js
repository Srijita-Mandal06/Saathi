/**
 * summaryService.js
 * Generates and stores the daily health summary after each call.
 * Uses OpenAI to create a human-readable narrative from the transcript analysis.
 */

import { supabase } from '../server.js'

/**
 * generateDailySummary
 * Creates a structured daily summary record in Supabase.
 * Called after analyzeTranscript returns results.
 */
export async function generateDailySummary({ elder, session, transcript, analysis }) {
  const { data: summary, error } = await supabase
    .from('call_summaries')
    .insert({
      elder_id:             elder.id,
      session_id:           session.id,
      call_date:            session.call_date,
      call_time:            new Date(session.started_at).toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata'
      }),
      duration_minutes:     session.duration_minutes,
      transcript:           transcript,
      overall_status:       analysis.alert_level === 'none' ? 'good'
                          : analysis.alert_level === 'warn' ? 'warn' : 'alert',
      mood_score:           analysis.mood_score,
      medication_adherence: analysis.medication_adherence,
      flags:                analysis.flags,
      summary:              analysis.summary,
      summary_brief:        analysis.summary_brief,
      ai_note:              analysis.ai_note,
      created_at:           new Date().toISOString(),
    })
    .select()
    .single()

  if (error) {
    console.error('[Summary] DB insert error:', error)
    return null
  }

  console.log(`[Summary] Saved daily summary for ${elder.name}: ${summary.id}`)

  // Update elder's streak
  await updateStreak(elder, analysis)

  return summary
}

/**
 * updateStreak
 * Increments streak if today's call was fine, resets on alert.
 */
async function updateStreak(elder, analysis) {
  const increment = analysis.alert_level === 'none' ? 1 : 0
  const newStreak = increment ? (elder.streak || 0) + 1 : elder.streak

  await supabase
    .from('elders')
    .update({
      streak:          newStreak,
      last_call_date:  new Date().toISOString(),
      last_mood_score: analysis.mood_score,
    })
    .eq('id', elder.id)
}

/**
 * getRecentHistory
 * Fetches the last N call summaries for an elder — used for LLM memory/context.
 */
export async function getRecentHistory(elderId, limit = 5) {
  const { data } = await supabase
    .from('call_summaries')
    .select('call_date, summary_brief, mood_score, flags, medication_adherence')
    .eq('elder_id', elderId)
    .order('call_date', { ascending: false })
    .limit(limit)

  return data || []
}
