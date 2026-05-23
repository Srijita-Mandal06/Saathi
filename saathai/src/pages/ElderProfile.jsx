import { useState } from 'react'
import { mockElderProfile } from '../lib/supabase'
import { User, Phone, MapPin, Globe, Clock, Edit2, Save, Plus, Trash2, Check } from 'lucide-react'
import TestCallPanel from '../components/TestCallPanel'

export default function ElderProfile() {
  const [editing, setEditing] = useState(false)
  const [profile, setProfile] = useState(mockElderProfile)

  return (
    <div className="p-8 max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-800">Elder Profile</h1>
          <p className="text-stone-500 mt-1 text-sm">Setup and manage Kamala Devi's profile</p>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className={editing ? 'btn-primary flex items-center gap-2' : 'btn-secondary flex items-center gap-2'}
        >
          {editing ? <><Save size={15} /> Save changes</> : <><Edit2 size={15} /> Edit profile</>}
        </button>
      </div>

      {/* Profile hero */}
      <div className="card p-6 mb-5 flex items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-saffron-400 flex items-center justify-center text-white font-display text-2xl font-bold shadow-lg flex-shrink-0">
          KD
        </div>
        <div className="flex-1">
          <h2 className="font-display text-2xl font-bold text-stone-800">{profile.name}</h2>
          <p className="text-stone-500 text-sm mt-1">{profile.age} years old · {profile.address}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-2 rounded-full bg-teal-400 blink"></span>
            <span className="text-xs text-teal-700 font-medium">Active — daily calls enabled</span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-3xl font-display font-bold text-saffron-500">{profile.streak}</p>
          <p className="text-xs text-stone-400">day streak 🔥</p>
        </div>
      </div>

      {/* Basic info */}
      <div className="card p-6 mb-5">
        <h3 className="font-display text-lg font-bold text-stone-800 mb-4">Contact Details</h3>
        <div className="space-y-4">
          {[
            { icon: User,   label: 'Full Name',    key: 'name',      value: profile.name },
            { icon: Phone,  label: 'Phone Number', key: 'phone',     value: profile.phone },
            { icon: MapPin, label: 'Address',      key: 'address',   value: profile.address },
            { icon: Globe,  label: 'Language',     key: 'language',  value: profile.language, type: 'select', options: ['Bengali', 'Hindi', 'English', 'Tamil', 'Telugu', 'Marathi'] },
            { icon: Clock,  label: 'Call Time',    key: 'call_time', value: profile.call_time, type: 'time' },
          ].map(({ icon: Icon, label, key, value, type, options }) => (
            <div key={key} className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-cream-100 flex items-center justify-center flex-shrink-0">
                <Icon size={15} className="text-stone-500" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-stone-400 mb-1">{label}</p>
                {editing ? (
                  type === 'select' ? (
                    <select
                      className="input py-2 text-sm"
                      value={value}
                      onChange={e => setProfile({...profile, [key]: e.target.value})}
                    >
                      {options.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={type || 'text'}
                      className="input py-2 text-sm"
                      value={value}
                      onChange={e => setProfile({...profile, [key]: e.target.value})}
                    />
                  )
                ) : (
                  <p className="text-sm font-medium text-stone-800">{value}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Family members */}
      <div className="card p-6 mb-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-lg font-bold text-stone-800">Emergency Contacts</h3>
          <button className="text-xs btn-secondary py-1.5 px-3 flex items-center gap-1">
            <Plus size={13} /> Add contact
          </button>
        </div>
        <div className="space-y-3">
          {profile.family_members.map((m, i) => (
            <div key={i} className="flex items-center gap-4 p-3.5 bg-cream-50 rounded-xl border border-cream-200">
              <div className="w-9 h-9 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-semibold text-sm flex-shrink-0">
                {m.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-stone-800">{m.name}</p>
                <p className="text-xs text-stone-500">{m.relation} · {m.phone}</p>
              </div>
              <div className="flex items-center gap-2">
                {m.whatsapp && (
                  <span className="text-xs bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded-full">
                    WhatsApp ✓
                  </span>
                )}
                {editing && (
                  <button className="text-red-400 hover:text-red-600">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Onboarding checklist */}
      <div className="card p-6 bg-gradient-to-br from-saffron-50 to-cream-50 border-saffron-200">
        <h3 className="font-display text-lg font-bold text-stone-800 mb-3">Setup Checklist</h3>
        <div className="space-y-2.5">
          {[
            { done: true,  text: 'Elder phone number added' },
            { done: true,  text: 'Preferred language set (Bengali)' },
            { done: true,  text: 'Daily call time configured' },
            { done: true,  text: 'Emergency contacts added (2)' },
            { done: true,  text: 'Medications entered (3 medicines)' },
            { done: false, text: 'Test call completed' },
          ].map(({ done, text }) => (
            <div key={text} className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${done ? 'bg-teal-500' : 'bg-cream-300'}`}>
                {done && <Check size={11} className="text-white" />}
              </div>
              <p className={`text-sm ${done ? 'text-stone-700' : 'text-stone-400'}`}>{text}</p>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <TestCallPanel elder={profile} compact />
        </div>
      </div>
    </div>
  )
}
