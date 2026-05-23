/**
 * alertService.js
 * Sends WhatsApp and SMS alerts to family members.
 * Uses Twilio's WhatsApp sandbox / production channel.
 */

import twilio from 'twilio'
import { supabase } from '../server.js'

const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
)

/**
 * sendAlerts
 * Dispatches alert messages to all family members of an elder.
 * Called immediately after AI analysis detects a concern.
 */
export async function sendAlerts({ elder, analysis, sessionId }) {
  if (analysis.alert_level === 'none') return

  const { data: familyMembers } = await supabase
    .from('family_members')
    .select('*')
    .eq('elder_id', elder.id)

  if (!familyMembers?.length) {
    console.warn(`[Alerts] No family members found for elder ${elder.id}`)
    return
  }

  const alertMessage = analysis.alert_message || buildDefaultAlertMessage(elder, analysis)
  const results = []

  for (const member of familyMembers) {
    try {
      // Try WhatsApp first
      if (member.whatsapp_enabled) {
        const msg = await twilioClient.messages.create({
          from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
          to:   `whatsapp:${member.phone}`,
          body: alertMessage,
        })
        results.push({ member: member.name, channel: 'whatsapp', sid: msg.sid })
        console.log(`[Alert] WhatsApp sent to ${member.name}: ${msg.sid}`)
      }

      // SMS fallback
      if (member.sms_enabled) {
        const sms = await twilioClient.messages.create({
          from: process.env.TWILIO_PHONE_NUMBER,
          to:   member.phone,
          body: alertMessage,
        })
        results.push({ member: member.name, channel: 'sms', sid: sms.sid })
        console.log(`[Alert] SMS sent to ${member.name}: ${sms.sid}`)
      }
    } catch (err) {
      console.error(`[Alert] Failed to send to ${member.name}:`, err.message)
    }
  }

  // Log alert to database
  await supabase.from('alerts').insert({
    elder_id:    elder.id,
    session_id:  sessionId,
    alert_level: analysis.alert_level,
    title:       `${analysis.flags[0] || 'Concern detected'} during morning call`,
    message:     alertMessage,
    flags:       analysis.flags,
    sent_to:     results.map(r => r.member),
    resolved:    false,
    created_at:  new Date().toISOString(),
  })

  return results
}

/**
 * Build a natural, AI-written-style default alert message.
 * This is the fallback if the LLM didn't generate one.
 */
function buildDefaultAlertMessage(elder, analysis) {
  const severity = analysis.alert_level === 'alert' ? '🚨 URGENT' : '⚠️ Heads up'
  const flags = analysis.flags.join(', ') || 'unusual response during check-in'

  return `${severity}: SaathiAI just completed its daily call with ${elder.name}.

During today's call, we detected: ${flags}

Summary: ${analysis.summary}

Please check in with ${elder.name} as soon as possible.

— SaathiAI Care Companion`
}
