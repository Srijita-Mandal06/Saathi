/**
 * testCalls.js - Manual Twilio smoke-test calls.
 */

import { Router } from 'express'
import twilio from 'twilio'

const router = Router()

function requireTwilioConfig() {
  const missing = [
    'TWILIO_ACCOUNT_SID',
    'TWILIO_AUTH_TOKEN',
    'TWILIO_PHONE_NUMBER',
  ].filter(key => !process.env[key])

  if (missing.length) {
    throw new Error(`Missing Twilio environment variables: ${missing.join(', ')}`)
  }
}

function normalizePhone(phone) {
  return String(phone || '').replace(/[\s().-]/g, '')
}

function escapeXml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

// POST /api/test-call - place a simple test call to the supplied phone number.
router.post('/', async (req, res) => {
  const phone = normalizePhone(req.body.phone)
  const name = req.body.name || 'there'

  if (!/^\+\d{8,15}$/.test(phone)) {
    return res.status(400).json({
      error: 'Enter the phone number in international format, for example +919830012345.',
    })
  }

  try {
    requireTwilioConfig()

    const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    const safeName = escapeXml(name)
    const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Aditi" language="en-IN">Hello ${safeName}. This is SaathiAI. Your test call is working. We will call you daily at your scheduled time. Have a peaceful day.</Say>
</Response>`

    const call = await client.calls.create({
      to: phone,
      from: process.env.TWILIO_PHONE_NUMBER,
      twiml,
    })

    res.json({
      success: true,
      sid: call.sid,
      message: `Test call started to ${phone}.`,
    })
  } catch (err) {
    console.error('[TestCall] Failed:', err.message)
    res.status(500).json({ error: err.message })
  }
})

export default router
