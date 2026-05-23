// lib/supabase.js
// Replace with your actual Supabase project URL and anon key
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

// ─── Mock data for demo ────────────────────────────────────────────────────

export const mockElderProfile = {
  id: 'elder-001',
  name: 'Kamala Devi',
  phone: '+91 98300 12345',
  language: 'Bengali',
  age: 74,
  address: 'Salt Lake, Kolkata',
  photo_initials: 'KD',
  call_time: '09:30',
  timezone: 'Asia/Kolkata',
  status: 'active',
  family_members: [
    { name: 'Arjun Bose', relation: 'Son', phone: '+91 99001 55678', whatsapp: true },
    { name: 'Priya Sharma', relation: 'Daughter', phone: '+44 7700 900456', whatsapp: true },
  ],
  medications: [
    { name: 'Amlodipine 5mg', schedule: ['Morning'], purpose: 'Blood Pressure' },
    { name: 'Metformin 500mg', schedule: ['Morning', 'Evening'], purpose: 'Diabetes' },
    { name: 'Atorvastatin 10mg', schedule: ['Night'], purpose: 'Cholesterol' },
  ],
  streak: 18,
}

export const mockDailySummaries = [
  {
    id: 'sum-001',
    date: '2025-05-23',
    call_time: '09:34',
    duration_minutes: 8,
    overall_status: 'good',
    mood_score: 8,
    medication_adherence: true,
    flags: [],
    transcript_snippet: '"Bhalo achhi, kal raat bhaloi ghum hoyechilo. Oi tablet ta khaichhi subhe. Aaj bela Arjun er sathe phone e kotha holam."',
    summary: 'Kamala Devi is in good spirits today. She confirmed taking all morning medications on time. She slept well and spoke to her son Arjun. No health concerns reported. Mood: cheerful.',
    ai_note: 'Mentioned improved sleep quality — positive trend over last 5 days.',
  },
  {
    id: 'sum-002',
    date: '2025-05-22',
    call_time: '09:31',
    duration_minutes: 11,
    overall_status: 'warn',
    mood_score: 5,
    medication_adherence: false,
    flags: ['Missed evening Metformin', 'Mentioned mild dizziness'],
    transcript_snippet: '"Mathata ektu ghurche mone hocche. Kal raat er tablet ta bhule giyechilam... ki jani, haath ta shala dhorche."',
    summary: 'Kamala Devi mentioned mild dizziness this morning and forgot her evening Metformin yesterday. She also noted some hand trembling — could be related to missed dose. Family alerted.',
    ai_note: 'Missed medication + dizziness may be correlated. Recommend follow-up call.',
  },
  {
    id: 'sum-003',
    date: '2025-05-21',
    call_time: '09:33',
    duration_minutes: 7,
    overall_status: 'good',
    mood_score: 9,
    medication_adherence: true,
    flags: [],
    transcript_snippet: '"Aaj khub bhalo lagche! Natur er sange garden e giyechilam. Phool gulo phutechhe."',
    summary: 'Excellent day. Kamala went to the garden with her neighbour Natur. Mood was very elevated. All medications taken. Sleep was restful.',
    ai_note: 'Social activity detected — positive impact on mood score.',
  },
  {
    id: 'sum-004',
    date: '2025-05-20',
    call_time: '09:29',
    duration_minutes: 6,
    overall_status: 'good',
    mood_score: 7,
    medication_adherence: true,
    flags: [],
    transcript_snippet: '"Subhe brishti holo tai bairie jainee. Kintu tablet e thik thak kheye niyechi."',
    summary: 'Stayed indoors due to rain. All medications taken. Slightly lower mood due to weather — normal seasonal pattern.',
    ai_note: null,
  },
  {
    id: 'sum-005',
    date: '2025-05-19',
    call_time: '09:35',
    duration_minutes: 9,
    overall_status: 'good',
    mood_score: 8,
    medication_adherence: true,
    flags: [],
    transcript_snippet: '"Priya phone korlo London theke, khub bhalo laglo. Ranna korechi aaj."',
    summary: 'Received call from daughter Priya in London — elevated mood. Cooked lunch herself — good sign of independence. All medications on schedule.',
    ai_note: 'Self-reported cooking — cognitive and physical engagement positive indicator.',
  },
  {
    id: 'sum-006',
    date: '2025-05-18',
    call_time: '09:30',
    duration_minutes: 14,
    overall_status: 'alert',
    mood_score: 3,
    medication_adherence: false,
    flags: ['Reported chest tightness', 'Very low mood', 'Missed 2 medications'],
    transcript_snippet: '"Buke ektu chakka chamki lagche... bhalo lagche na... tablet er kotha mone nei."',
    summary: '⚠️ URGENT: Kamala reported chest tightness and very low mood. Missed both morning medications. Emergency alert sent to Arjun and Priya immediately.',
    ai_note: 'Emergency protocol triggered. Family contacted within 2 minutes of call end.',
  },
]

export const mockAlerts = [
  {
    id: 'alert-001',
    date: '2025-05-22',
    time: '09:43',
    type: 'warn',
    title: 'Missed medication + dizziness',
    message: 'Kamala mentioned missing her evening Metformin and experiencing mild dizziness. Sent WhatsApp alert to Arjun and Priya.',
    resolved: true,
  },
  {
    id: 'alert-002',
    date: '2025-05-18',
    time: '09:44',
    type: 'alert',
    title: '🚨 Chest tightness reported',
    message: 'URGENT: Kamala reported chest tightness and significantly low mood. Emergency alert sent. Please check in immediately.',
    resolved: true,
  },
]

export const mockMoodHistory = [
  { day: 'May 18', score: 3, status: 'alert' },
  { day: 'May 19', score: 8, status: 'good' },
  { day: 'May 20', score: 7, status: 'good' },
  { day: 'May 21', score: 9, status: 'good' },
  { day: 'May 22', score: 5, status: 'warn' },
  { day: 'May 23', score: 8, status: 'good' },
]
