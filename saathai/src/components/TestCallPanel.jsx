import { useState } from 'react'
import { Phone, Loader2, CheckCircle, AlertTriangle } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3005'

export default function TestCallPanel({ elder, compact = false }) {
  const [phone, setPhone] = useState(elder.phone || '')
  const [callState, setCallState] = useState({ status: 'idle', message: '' })

  async function makeTestCall() {
    setCallState({ status: 'loading', message: '' })

    try {
      const response = await fetch(`${API_URL}/api/test-call`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: elder.name,
          phone,
        }),
      })
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.error || 'Could not start the test call.')
      }

      setCallState({
        status: 'success',
        message: result.message || 'Test call started. Your phone should ring shortly.',
      })
    } catch (err) {
      setCallState({
        status: 'error',
        message: err.message === 'Failed to fetch'
          ? `Cannot reach the backend at ${API_URL}. Start the backend and try again.`
          : err.message,
      })
    }
  }

  return (
    <div className={compact ? '' : 'card p-5 border-saffron-200 bg-saffron-50'}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-stone-800">Test Call</h3>
          <p className="text-sm text-stone-500 mt-1">Place a real Twilio test call to this number.</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-saffron-400 flex items-center justify-center text-white flex-shrink-0">
          <Phone size={18} />
        </div>
      </div>

      <label className="label mt-4" htmlFor="test-call-phone">Phone number</label>
      <input
        id="test-call-phone"
        className="input bg-white"
        value={phone}
        onChange={e => setPhone(e.target.value)}
        placeholder="+919830012345"
      />

      <button
        onClick={makeTestCall}
        disabled={callState.status === 'loading'}
        className="mt-4 btn-primary text-sm w-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {callState.status === 'loading' ? (
          <>
            <Loader2 size={15} className="animate-spin" />
            Calling now...
          </>
        ) : (
          <>
            <Phone size={15} />
            Make test call now
          </>
        )}
      </button>

      {callState.message && (
        <div className={`mt-3 flex items-start gap-2 text-sm ${callState.status === 'success' ? 'text-teal-700' : 'text-red-600'}`}>
          {callState.status === 'success' ? <CheckCircle size={15} className="mt-0.5 flex-shrink-0" /> : <AlertTriangle size={15} className="mt-0.5 flex-shrink-0" />}
          <p>{callState.message}</p>
        </div>
      )}
    </div>
  )
}
