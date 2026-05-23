import { useState } from 'react'
import { mockElderProfile, mockDailySummaries, mockMoodHistory } from '../lib/supabase'
import {
  Heart, Phone, Pill, AlertTriangle, CheckCircle, TrendingUp,
  MessageSquare, Clock, Flame, ChevronRight, Sparkles, Bell
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, ReferenceLine
} from 'recharts'
import TestCallPanel from '../components/TestCallPanel'

const statusColors = {
  good:  { dot: 'bg-teal-400',   badge: 'status-good', label: 'All Good' },
  warn:  { dot: 'bg-amber-400',  badge: 'status-warn', label: 'Needs Attention' },
  alert: { dot: 'bg-red-500',    badge: 'status-alert', label: 'Alert' },
}

function SummaryCard({ summary }) {
  const [expanded, setExpanded] = useState(false)
  const s = statusColors[summary.overall_status]

  return (
    <div className={`card p-5 cursor-pointer hover:shadow-md transition-all duration-200 ${expanded ? 'ring-2 ring-saffron-200' : ''}`}
      onClick={() => setExpanded(!expanded)}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1 ${s.dot}`}></span>
          <div>
            <p className="font-semibold text-stone-800 text-sm">{summary.date}</p>
            <p className="text-xs text-stone-400 mt-0.5">
              Call at {summary.call_time} · {summary.duration_minutes} min
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {summary.flags.length > 0 && (
            <span className="text-xs status-alert px-2.5 py-1 rounded-full font-medium">
              {summary.flags.length} flag{summary.flags.length > 1 ? 's' : ''}
            </span>
          )}
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${s.badge}`}>{s.label}</span>
          <ChevronRight size={15} className={`text-stone-400 transition-transform ${expanded ? 'rotate-90' : ''}`} />
        </div>
      </div>

      {/* Transcript snippet */}
      <div className="mt-3 px-4 py-3 bg-cream-50 rounded-xl border-l-4 border-saffron-300">
        <p className="text-sm text-stone-600 italic font-body leading-relaxed">{summary.transcript_snippet}</p>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="mt-4 space-y-3 animate-slide-up">
          <div className="p-4 bg-teal-50 rounded-xl border border-teal-100">
            <div className="flex items-start gap-2">
              <Sparkles size={15} className="text-teal-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-teal-800 leading-relaxed">{summary.summary}</p>
            </div>
          </div>
          {summary.ai_note && (
            <div className="p-3 bg-saffron-50 rounded-xl border border-saffron-100">
              <p className="text-xs text-saffron-800"><span className="font-semibold">AI Note:</span> {summary.ai_note}</p>
            </div>
          )}
          {summary.flags.length > 0 && (
            <div className="space-y-1.5">
              {summary.flags.map((f, i) => (
                <div key={i} className="flex items-center gap-2 p-2.5 bg-red-50 rounded-lg border border-red-100">
                  <AlertTriangle size={13} className="text-red-500 flex-shrink-0" />
                  <span className="text-xs text-red-700">{f}</span>
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center gap-4 text-xs text-stone-400 pt-1">
            <span className="flex items-center gap-1.5">
              <Heart size={12} className={summary.medication_adherence ? 'text-teal-500' : 'text-red-400'} />
              Meds: {summary.medication_adherence ? 'Taken ✓' : 'Missed ✗'}
            </span>
            <span className="flex items-center gap-1.5">
              <TrendingUp size={12} className="text-saffron-500" />
              Mood: {summary.mood_score}/10
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const score = payload[0].value
    return (
      <div className="bg-white border border-cream-300 rounded-xl shadow-lg p-3">
        <p className="text-xs text-stone-500">{label}</p>
        <p className="text-lg font-display font-bold text-stone-800">{score}<span className="text-sm text-stone-400">/10</span></p>
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const elder = mockElderProfile
  const today = mockDailySummaries[0]
  const s = statusColors[today.overall_status]

  const adherenceRate = Math.round(
    (mockDailySummaries.filter(s => s.medication_adherence).length / mockDailySummaries.length) * 100
  )
  const avgMood = (mockDailySummaries.reduce((a, s) => a + s.mood_score, 0) / mockDailySummaries.length).toFixed(1)

  return (
    <div className="p-8 max-w-5xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-stone-400 font-medium mb-1">Good morning, Arjun 🙏</p>
        <h1 className="font-display text-3xl font-bold text-stone-800">
          Amma's Dashboard
        </h1>
        <p className="text-stone-500 mt-1 text-sm">Last updated: Today, 9:42 AM</p>
      </div>

      {/* Today's Status Hero */}
      <div className="card p-6 mb-6 bg-gradient-to-br from-white to-cream-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-saffron-50 rounded-full -translate-y-1/2 translate-x-1/4 opacity-60" />
        <div className="relative">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-stone-500 font-medium mb-2">Today's check-in</p>
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full flex-shrink-0 ${s.dot}`}></span>
                <h2 className="font-display text-2xl font-bold text-stone-800">{s.label}</h2>
              </div>
              <p className="mt-3 text-stone-600 leading-relaxed max-w-lg text-sm">
                {today.summary}
              </p>
            </div>
            <div className="text-right flex-shrink-0 ml-6">
              <div className="w-20 h-20 rounded-full bg-saffron-400 flex items-center justify-center text-white font-display text-2xl font-bold shadow-lg">
                KD
              </div>
              <div className="mt-2 flex items-center gap-1 text-xs text-stone-500 justify-end">
                <Flame size={12} className="text-saffron-500" />
                {elder.streak} day streak
              </div>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-4">
            <div className="p-3.5 bg-teal-50 rounded-xl border border-teal-100 text-center">
              <CheckCircle size={18} className="text-teal-600 mx-auto mb-1" />
              <p className="text-xs text-teal-600 font-medium">Medications</p>
              <p className="text-sm font-bold text-teal-800 mt-0.5">All taken ✓</p>
            </div>
            <div className="p-3.5 bg-saffron-50 rounded-xl border border-saffron-100 text-center">
              <TrendingUp size={18} className="text-saffron-600 mx-auto mb-1" />
              <p className="text-xs text-saffron-600 font-medium">Mood Score</p>
              <p className="text-sm font-bold text-saffron-800 mt-0.5">{today.mood_score}/10</p>
            </div>
            <div className="p-3.5 bg-purple-50 rounded-xl border border-purple-100 text-center">
              <Clock size={18} className="text-purple-600 mx-auto mb-1" />
              <p className="text-xs text-purple-600 font-medium">Call Duration</p>
              <p className="text-sm font-bold text-purple-800 mt-0.5">{today.duration_minutes} min</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <TestCallPanel elder={elder} />
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { icon: Heart, label: 'Med Adherence', value: `${adherenceRate}%`, color: 'text-teal-600', bg: 'bg-teal-50 border-teal-100' },
          { icon: TrendingUp, label: 'Avg Mood (7d)', value: `${avgMood}/10`, color: 'text-saffron-600', bg: 'bg-saffron-50 border-saffron-100' },
          { icon: Phone, label: 'Total Calls', value: `${mockDailySummaries.length}`, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
          { icon: Bell, label: 'Alerts This Week', value: '2', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-100' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className={`card p-4 border ${bg}`}>
            <Icon size={18} className={`${color} mb-2`} />
            <p className="text-2xl font-display font-bold text-stone-800">{value}</p>
            <p className="text-xs text-stone-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Mood Chart */}
      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-lg font-bold text-stone-800">Mood Trend (Past 6 Days)</h2>
          <span className="text-xs text-stone-400 bg-cream-100 px-3 py-1.5 rounded-full">AI-generated scores</span>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockMoodHistory} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F3EBDA" />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#92847A' }} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: '#92847A' }} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={6} stroke="#F59500" strokeDasharray="4 4" label={{ value: 'threshold', position: 'right', fontSize: 10, fill: '#D97800' }} />
              <Line
                type="monotone" dataKey="score"
                stroke="#F59500" strokeWidth={2.5}
                dot={({ cx, cy, payload }) => {
                  const color = payload.status === 'alert' ? '#DC2626' : payload.status === 'warn' ? '#D97706' : '#0E8F70'
                  return <circle key={cx} cx={cx} cy={cy} r={5} fill={color} stroke="white" strokeWidth={2} />
                }}
                activeDot={{ r: 7, fill: '#F59500', stroke: 'white', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Summaries */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-stone-800">Recent Conversations</h2>
          <button className="text-sm text-saffron-600 hover:text-saffron-700 font-medium flex items-center gap-1">
            View all <ChevronRight size={15} />
          </button>
        </div>
        <div className="space-y-3">
          {mockDailySummaries.slice(0, 4).map(s => (
            <SummaryCard key={s.id} summary={s} />
          ))}
        </div>
      </div>
    </div>
  )
}
