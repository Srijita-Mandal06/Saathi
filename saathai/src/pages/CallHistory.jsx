import { useState } from 'react'
import { mockDailySummaries } from '../lib/supabase'
import { Phone, Clock, MessageSquare, TrendingUp, Filter, Heart, Sparkles, ChevronDown } from 'lucide-react'

const statusColors = {
  good:  { bg: 'bg-teal-50',   text: 'text-teal-700',   border: 'border-teal-200',   label: 'Good',      dot: 'bg-teal-400' },
  warn:  { bg: 'bg-amber-50',  text: 'text-amber-700',  border: 'border-amber-200',  label: 'Warning',   dot: 'bg-amber-400' },
  alert: { bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200',    label: 'Alert',     dot: 'bg-red-500' },
}

export default function CallHistory() {
  const [filter, setFilter] = useState('all')
  const [expanded, setExpanded] = useState(null)

  const filtered = filter === 'all' ? mockDailySummaries
    : mockDailySummaries.filter(s => s.overall_status === filter)

  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-800">Call History</h1>
        <p className="text-stone-500 mt-1 text-sm">All conversations between SaathiAI and Kamala Devi</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-4 text-center">
          <p className="text-3xl font-display font-bold text-stone-800">{mockDailySummaries.length}</p>
          <p className="text-xs text-stone-500 mt-1">Total calls</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-display font-bold text-teal-600">
            {mockDailySummaries.filter(s => s.overall_status === 'good').length}
          </p>
          <p className="text-xs text-stone-500 mt-1">Good days</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-3xl font-display font-bold text-saffron-500">
            {Math.round(mockDailySummaries.reduce((a, s) => a + s.duration_minutes, 0) / mockDailySummaries.length)} min
          </p>
          <p className="text-xs text-stone-500 mt-1">Avg call duration</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2 mb-5">
        <Filter size={14} className="text-stone-400" />
        {['all', 'good', 'warn', 'alert'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
              filter === f
                ? 'bg-saffron-400 text-white'
                : 'bg-cream-100 text-stone-600 hover:bg-cream-200'
            }`}
          >
            {f === 'all' ? 'All calls' : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Call list */}
      <div className="space-y-3">
        {filtered.map(call => {
          const s = statusColors[call.overall_status]
          const isExpanded = expanded === call.id

          return (
            <div key={call.id} className={`card overflow-hidden transition-all duration-200 hover:shadow-md`}>
              <button
                className="w-full p-5 text-left"
                onClick={() => setExpanded(isExpanded ? null : call.id)}
              >
                <div className="flex items-center gap-4">
                  {/* Date badge */}
                  <div className="w-12 text-center flex-shrink-0">
                    <div className="text-lg font-display font-bold text-stone-800 leading-none">
                      {call.date.split('-')[2]}
                    </div>
                    <div className="text-xs text-stone-400 mt-0.5">
                      {new Date(call.date).toLocaleDateString('en-IN', { month: 'short' })}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-2 h-2 rounded-full ${s.dot}`}></span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${s.bg} ${s.text} ${s.border}`}>
                        {s.label}
                      </span>
                      {call.flags.length > 0 && (
                        <span className="text-xs bg-red-50 text-red-600 border border-red-200 px-2 py-0.5 rounded-full">
                          {call.flags.length} flag{call.flags.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-stone-600 line-clamp-1">
                      {call.summary.replace('⚠️ URGENT: ', '')}
                    </p>
                  </div>

                  <div className="text-right flex-shrink-0 flex items-center gap-4">
                    <div className="hidden sm:block">
                      <p className="text-xs text-stone-500 flex items-center gap-1 justify-end">
                        <Clock size={11} /> {call.call_time}
                      </p>
                      <p className="text-xs text-stone-400 flex items-center gap-1 mt-0.5 justify-end">
                        <Phone size={11} /> {call.duration_minutes} min
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-center">
                        <p className="text-lg font-display font-bold text-stone-800 leading-none">{call.mood_score}</p>
                        <p className="text-xs text-stone-400">mood</p>
                      </div>
                      <Heart size={14} className={call.medication_adherence ? 'text-teal-500' : 'text-red-400'} />
                      <ChevronDown size={15} className={`text-stone-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </div>
                  </div>
                </div>
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 border-t border-cream-200 pt-4 animate-slide-up space-y-4">
                  {/* Transcript */}
                  <div className="p-4 bg-cream-50 rounded-xl border-l-4 border-saffron-300">
                    <p className="text-xs text-stone-400 mb-1.5 flex items-center gap-1.5">
                      <MessageSquare size={11} /> Transcript excerpt (Bengali)
                    </p>
                    <p className="text-sm text-stone-700 italic leading-relaxed">{call.transcript_snippet}</p>
                  </div>

                  {/* AI Summary */}
                  <div className="p-4 bg-teal-50 rounded-xl border border-teal-100">
                    <p className="text-xs text-teal-600 mb-1.5 flex items-center gap-1.5 font-medium">
                      <Sparkles size={11} /> AI Summary
                    </p>
                    <p className="text-sm text-teal-900 leading-relaxed">{call.summary}</p>
                  </div>

                  {call.ai_note && (
                    <div className="p-3 bg-saffron-50 rounded-xl border border-saffron-100">
                      <p className="text-xs text-saffron-800">
                        <span className="font-semibold">🤖 AI Note:</span> {call.ai_note}
                      </p>
                    </div>
                  )}

                  {call.flags.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-stone-500">Flags raised:</p>
                      {call.flags.map((f, i) => (
                        <div key={i} className="flex items-center gap-2 p-2.5 bg-red-50 rounded-lg border border-red-100">
                          <span className="text-xs text-red-700">⚠️ {f}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-6 text-xs text-stone-500 pt-1 border-t border-cream-200">
                    <span>Language: Bengali</span>
                    <span>Mood: {call.mood_score}/10</span>
                    <span>Meds: {call.medication_adherence ? '✓ All taken' : '✗ Missed'}</span>
                    <span>Duration: {call.duration_minutes} min</span>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
