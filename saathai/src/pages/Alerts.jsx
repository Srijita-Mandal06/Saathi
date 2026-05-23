import { mockAlerts } from '../lib/supabase'
import { AlertTriangle, CheckCircle, Bell, MessageSquare, Phone, Clock } from 'lucide-react'

export default function Alerts() {
  const unresolved = mockAlerts.filter(a => !a.resolved)

  return (
    <div className="p-8 max-w-3xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-800">Alerts</h1>
        <p className="text-stone-500 mt-1 text-sm">Flagged events that needed your attention</p>
      </div>

      {/* Active banner */}
      {unresolved.length === 0 ? (
        <div className="card p-6 mb-6 bg-teal-50 border-teal-200 flex items-center gap-4">
          <CheckCircle size={28} className="text-teal-500 flex-shrink-0" />
          <div>
            <p className="font-semibold text-teal-800">All clear!</p>
            <p className="text-sm text-teal-600">No active alerts. Kamala is doing well.</p>
          </div>
        </div>
      ) : (
        <div className="card p-6 mb-6 bg-red-50 border-red-200 flex items-center gap-4">
          <AlertTriangle size={28} className="text-red-500 flex-shrink-0" />
          <div>
            <p className="font-semibold text-red-800">{unresolved.length} Active Alert{unresolved.length > 1 ? 's' : ''}</p>
            <p className="text-sm text-red-600">Please check in with Kamala Devi.</p>
          </div>
          <div className="ml-auto flex gap-2">
            <button className="btn-danger text-sm">Mark resolved</button>
          </div>
        </div>
      )}

      {/* How alerts work */}
      <div className="card p-5 mb-6 bg-gradient-to-br from-cream-50 to-white">
        <h2 className="font-display text-base font-bold text-stone-800 mb-3">How alerts work</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: Phone, step: '1', text: 'SaathiAI detects concern during call', color: 'text-saffron-600', bg: 'bg-saffron-50' },
            { icon: Bell, step: '2', text: 'AI generates a natural language alert message', color: 'text-purple-600', bg: 'bg-purple-50' },
            { icon: MessageSquare, step: '3', text: 'WhatsApp & SMS sent to all family contacts', color: 'text-teal-600', bg: 'bg-teal-50' },
          ].map(({ icon: Icon, step, text, color, bg }) => (
            <div key={step} className={`p-4 ${bg} rounded-xl text-center`}>
              <div className={`w-7 h-7 rounded-full bg-white flex items-center justify-center mx-auto mb-2 text-xs font-bold ${color}`}>
                {step}
              </div>
              <Icon size={18} className={`${color} mx-auto mb-2`} />
              <p className="text-xs text-stone-600 leading-snug">{text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Alert history */}
      <h2 className="font-display text-lg font-bold text-stone-800 mb-4">Alert History</h2>
      <div className="space-y-4">
        {mockAlerts.map(alert => (
          <div key={alert.id} className={`card p-5 border-l-4 ${
            alert.type === 'alert' ? 'border-l-red-500' : 'border-l-amber-400'
          }`}>
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <AlertTriangle size={18} className={alert.type === 'alert' ? 'text-red-500' : 'text-amber-500'} />
                <div>
                  <p className="font-semibold text-stone-800 text-sm">{alert.title}</p>
                  <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-1">
                    <Clock size={10} /> {alert.date} at {alert.time}
                  </p>
                </div>
              </div>
              {alert.resolved && (
                <span className="text-xs status-good px-2.5 py-1 rounded-full flex items-center gap-1">
                  <CheckCircle size={10} /> Resolved
                </span>
              )}
            </div>
            <p className="mt-3 text-sm text-stone-600 leading-relaxed">{alert.message}</p>

            <div className="mt-3 flex gap-2">
              <button className="text-xs btn-secondary py-1.5 px-3">View call transcript</button>
              <button className="text-xs btn-secondary py-1.5 px-3">Contact family</button>
            </div>
          </div>
        ))}
      </div>

      {/* Demo alert simulation */}
      <div className="mt-8 card p-5 border border-dashed border-saffron-300 bg-saffron-50">
        <p className="text-xs font-semibold text-saffron-800 mb-1">🎯 Hackathon Demo</p>
        <p className="text-sm text-saffron-700 mb-3">
          Simulate an emergency to see the AI alert flow in action — watch the WhatsApp message get generated automatically.
        </p>
        <button className="btn-primary text-sm">
          Simulate Emergency Alert
        </button>
      </div>
    </div>
  )
}
