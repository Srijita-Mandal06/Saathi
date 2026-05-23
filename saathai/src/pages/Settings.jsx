import { useState } from 'react'
import { Bell, Phone, Shield, CreditCard, Volume2, Globe, Clock, ChevronRight, Check, Sparkles } from 'lucide-react'

function ToggleRow({ label, desc, defaultOn = true }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <div className="flex items-center justify-between py-4 border-b border-cream-200 last:border-0">
      <div>
        <p className="text-sm font-medium text-stone-800">{label}</p>
        {desc && <p className="text-xs text-stone-400 mt-0.5">{desc}</p>}
      </div>
      <button
        onClick={() => setOn(!on)}
        className={`w-12 h-6 rounded-full transition-all duration-200 relative flex-shrink-0 ${on ? 'bg-saffron-400' : 'bg-stone-200'}`}
      >
        <span className={`w-4.5 h-4.5 bg-white rounded-full absolute top-0.5 transition-all duration-200 shadow-sm ${on ? 'left-6' : 'left-0.5'}`} style={{width: '1.1rem', height: '1.1rem'}} />
      </button>
    </div>
  )
}

function SettingSection({ icon: Icon, title, children }) {
  return (
    <div className="card p-6 mb-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-saffron-50 flex items-center justify-center">
          <Icon size={16} className="text-saffron-600" />
        </div>
        <h2 className="font-display text-base font-bold text-stone-800">{title}</h2>
      </div>
      {children}
    </div>
  )
}

export default function Settings() {
  return (
    <div className="p-8 max-w-2xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-stone-800">Settings</h1>
        <p className="text-stone-500 mt-1 text-sm">Configure SaathiAI's behavior for your family</p>
      </div>

      <SettingSection icon={Bell} title="Notifications">
        <ToggleRow label="WhatsApp alerts" desc="Send alert to family WhatsApp when concern detected" defaultOn={true} />
        <ToggleRow label="SMS fallback" desc="Also send SMS if WhatsApp delivery fails" defaultOn={true} />
        <ToggleRow label="Daily summary email" desc="Receive a daily summary every morning at 10 AM" defaultOn={true} />
        <ToggleRow label="Good news updates" desc="Get notified even when everything is fine" defaultOn={false} />
      </SettingSection>

      <SettingSection icon={Phone} title="Call Configuration">
        <ToggleRow label="Daily calls enabled" desc="SaathiAI calls Kamala Devi every day at 09:30 AM" defaultOn={true} />
        <ToggleRow label="Retry if no answer" desc="Try calling again after 30 minutes if no answer" defaultOn={true} />
        <ToggleRow label="Weekend calls" desc="Also call on Saturdays and Sundays" defaultOn={true} />
        <div className="py-4 border-b border-cream-200">
          <p className="text-sm font-medium text-stone-800 mb-2">Call language</p>
          <select className="input text-sm">
            <option>Bengali (বাংলা)</option>
            <option>Hindi (हिन्दी)</option>
            <option>English</option>
          </select>
        </div>
        <div className="py-4">
          <p className="text-sm font-medium text-stone-800 mb-2">AI Voice</p>
          <select className="input text-sm">
            <option>Warm female (Indian accent) — recommended</option>
            <option>Gentle male (Indian accent)</option>
            <option>Standard female</option>
          </select>
        </div>
      </SettingSection>

      <SettingSection icon={Shield} title="Privacy & Data">
        <ToggleRow label="Store call transcripts" desc="Keep full transcripts for 30 days" defaultOn={true} />
        <ToggleRow label="Long-term memory" desc="Allow AI to remember past conversations (improves quality)" defaultOn={true} />
        <ToggleRow label="Share data for research" desc="Anonymised data helps improve AI for all users" defaultOn={false} />
        <div className="py-3">
          <button className="text-sm text-red-500 hover:text-red-600 font-medium">
            Delete all conversation data →
          </button>
        </div>
      </SettingSection>

      <SettingSection icon={CreditCard} title="Subscription">
        <div className="p-4 bg-saffron-50 rounded-xl border border-saffron-200 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-saffron-800">Family Plan</p>
              <p className="text-sm text-saffron-600 mt-0.5">₹399/month · 1 elder · 2 family contacts</p>
            </div>
            <span className="text-xs bg-saffron-400 text-white px-3 py-1 rounded-full font-medium">Active</span>
          </div>
        </div>
        <div className="space-y-2">
          {[
            'Daily AI calls included',
            'Unlimited WhatsApp + SMS alerts',
            'Bengali, Hindi & English support',
            '30-day call history',
            'AI-generated daily summaries',
          ].map(f => (
            <div key={f} className="flex items-center gap-2.5">
              <Check size={14} className="text-teal-500 flex-shrink-0" />
              <p className="text-sm text-stone-600">{f}</p>
            </div>
          ))}
        </div>
        <button className="mt-4 btn-secondary text-sm w-full">
          Upgrade to Premium (₹699/month)
        </button>
      </SettingSection>

      <div className="card p-5 bg-gradient-to-br from-teal-50 to-cream-50 border-teal-200">
        <div className="flex items-start gap-3">
          <Sparkles size={18} className="text-teal-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-teal-800 text-sm">Built for Bharat</p>
            <p className="text-sm text-teal-700 mt-1 leading-relaxed">
              SaathiAI works on any ₹500 keypad phone — no smartphone, no app, no internet needed on the elder's side. 
              Just a regular phone call, every morning.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
