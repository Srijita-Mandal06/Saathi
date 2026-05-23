import { useState } from 'react'
import { mockElderProfile, mockDailySummaries } from '../lib/supabase'
import { Pill, Plus, Trash2, Clock, CheckCircle, XCircle, TrendingUp, Edit2 } from 'lucide-react'

const scheduleColors = {
  Morning: 'bg-amber-50 text-amber-700 border-amber-200',
  Evening: 'bg-purple-50 text-purple-700 border-purple-200',
  Night:   'bg-blue-50 text-blue-700 border-blue-200',
}

export default function Medications() {
  const [meds, setMeds] = useState(mockElderProfile.medications)
  const [showAdd, setShowAdd] = useState(false)
  const [newMed, setNewMed] = useState({ name: '', schedule: [], purpose: '' })

  const adherenceHistory = mockDailySummaries.slice(0, 6).map(s => ({
    date: s.date,
    taken: s.medication_adherence,
    status: s.overall_status,
  }))

  const adherenceRate = Math.round(
    (adherenceHistory.filter(h => h.taken).length / adherenceHistory.length) * 100
  )

  return (
    <div className="p-8 max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-800">Medications</h1>
          <p className="text-stone-500 mt-1 text-sm">SaathiAI checks these during every call</p>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          <Plus size={15} /> Add medicine
        </button>
      </div>

      {/* Adherence stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card p-5">
          <p className="text-4xl font-display font-bold text-teal-600">{adherenceRate}%</p>
          <p className="text-sm text-stone-500 mt-1">Adherence rate (6 days)</p>
          <div className="flex gap-1 mt-3">
            {adherenceHistory.map((h, i) => (
              <div key={i} className={`flex-1 h-2 rounded-full ${h.taken ? 'bg-teal-400' : 'bg-red-300'}`} title={h.date} />
            ))}
          </div>
          <p className="text-xs text-stone-400 mt-1">Each bar = one day</p>
        </div>
        <div className="card p-5">
          <p className="text-4xl font-display font-bold text-saffron-500">{meds.length}</p>
          <p className="text-sm text-stone-500 mt-1">Active medications</p>
          <div className="mt-3 space-y-1">
            {['Morning', 'Evening', 'Night'].map(time => (
              <div key={time} className="flex items-center justify-between text-xs">
                <span className="text-stone-500">{time}</span>
                <span className="font-medium text-stone-700">
                  {meds.filter(m => m.schedule.includes(time)).length} medicines
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add medicine form */}
      {showAdd && (
        <div className="card p-5 mb-5 border-saffron-200 bg-saffron-50 animate-slide-up">
          <h3 className="font-semibold text-stone-800 mb-4">Add New Medication</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label">Medicine name & dosage</label>
              <input className="input" placeholder="e.g. Amlodipine 5mg"
                value={newMed.name} onChange={e => setNewMed({...newMed, name: e.target.value})} />
            </div>
            <div>
              <label className="label">Purpose</label>
              <input className="input" placeholder="e.g. Blood Pressure"
                value={newMed.purpose} onChange={e => setNewMed({...newMed, purpose: e.target.value})} />
            </div>
          </div>
          <div className="mb-4">
            <label className="label">Schedule</label>
            <div className="flex gap-2">
              {['Morning', 'Evening', 'Night'].map(time => (
                <label key={time} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newMed.schedule.includes(time)}
                    onChange={e => {
                      const schedule = e.target.checked
                        ? [...newMed.schedule, time]
                        : newMed.schedule.filter(t => t !== time)
                      setNewMed({...newMed, schedule})
                    }}
                    className="w-4 h-4 rounded accent-saffron-500"
                  />
                  <span className="text-sm text-stone-700">{time}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              className="btn-primary text-sm"
              onClick={() => {
                if (newMed.name) {
                  setMeds([...meds, newMed])
                  setNewMed({ name: '', schedule: [], purpose: '' })
                  setShowAdd(false)
                }
              }}
            >
              Save medication
            </button>
            <button className="btn-secondary text-sm" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Medications list */}
      <div className="space-y-3">
        {meds.map((med, i) => (
          <div key={i} className="card p-5 hover:shadow-md transition-all duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-saffron-100 flex items-center justify-center flex-shrink-0">
                  <Pill size={18} className="text-saffron-600" />
                </div>
                <div>
                  <p className="font-semibold text-stone-800">{med.name}</p>
                  <p className="text-xs text-stone-500 mt-0.5">{med.purpose}</p>
                  <div className="flex gap-1.5 mt-2">
                    {med.schedule.map(time => (
                      <span key={time} className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${scheduleColors[time]}`}>
                        {time}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="text-stone-400 hover:text-saffron-600 transition-colors">
                  <Edit2 size={14} />
                </button>
                <button
                  className="text-stone-400 hover:text-red-500 transition-colors"
                  onClick={() => setMeds(meds.filter((_, idx) => idx !== i))}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* Today's status */}
            <div className="mt-4 pt-4 border-t border-cream-200 flex items-center justify-between">
              <p className="text-xs text-stone-500">Today's status</p>
              <div className="flex items-center gap-1.5">
                <CheckCircle size={14} className="text-teal-500" />
                <span className="text-xs text-teal-700 font-medium">Confirmed taken · 09:34 AM</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="mt-6 card p-5 bg-gradient-to-br from-cream-50 to-white">
        <h3 className="font-display text-base font-bold text-stone-800 mb-3">How SaathiAI checks medications</h3>
        <div className="space-y-2.5">
          {[
            'During every call, SaathiAI naturally asks about each scheduled medication',
            'The AI understands natural responses in Bengali, Hindi, or English',
            'If a medication is missed, it asks follow-up questions gently',
            'Missed doses are flagged and family is alerted if pattern persists',
            'Adherence data is tracked and shown in weekly summaries',
          ].map((text, i) => (
            <div key={i} className="flex items-start gap-3">
              <span className="w-5 h-5 rounded-full bg-saffron-100 text-saffron-700 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {i + 1}
              </span>
              <p className="text-sm text-stone-600">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
