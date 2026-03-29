import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

export default function SettingsPanel({ apiKey, onSave, isOpen, onToggle }) {
  const [input, setInput] = useState(apiKey || '')
  const [saved, setSaved] = useState(false)
  const [voice, setVoice] = useState('enabled')

  const handleSave = () => {
    onSave(input)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <>
      {/* Toggle button */}
      <motion.button
        onClick={onToggle}
        className="fixed top-5 right-5 z-50 flex items-center gap-2 glass-panel px-3 py-2 rounded-sm
          text-xs font-jarvis text-arc-cyan/70 tracking-widest hover:text-arc-cyan
          transition-colors border border-arc-cyan/20 hover:border-arc-cyan/50"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        style={{ boxShadow: '0 0 12px rgba(0,212,255,0.1)' }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="2" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
        </svg>
        CONFIG
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onToggle}
            />

            {/* Panel */}
            <motion.div
              className="fixed top-0 right-0 h-full z-50 w-80"
              style={{
                background: 'rgba(2,8,16,0.95)',
                borderLeft: '1px solid rgba(0,212,255,0.2)',
                boxShadow: '-20px 0 60px rgba(0,100,255,0.1)',
              }}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.25 }}
            >
              {/* Corner detail */}
              <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-arc-cyan/40" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-arc-cyan/40" />

              <div className="p-6 h-full flex flex-col gap-6 overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-jarvis text-arc-cyan text-sm tracking-widest text-glow-sm">
                      SYSTEM CONFIG
                    </h2>
                    <p className="text-xs font-mono text-arc-cyan/40 mt-1">J.A.R.V.I.S v3.0</p>
                  </div>
                  <button onClick={onToggle} className="text-arc-cyan/40 hover:text-arc-cyan transition-colors">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <line x1="2" y1="2" x2="14" y2="14" stroke="currentColor" strokeWidth="1.5" />
                      <line x1="14" y1="2" x2="2" y2="14" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </button>
                </div>

                <div className="h-px bg-arc-cyan/20" />

                {/* API Key */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-jarvis text-arc-cyan/70 tracking-widest">
                    CLAUDE API KEY
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="sk-ant-api03-..."
                      className="w-full bg-transparent border border-arc-cyan/25 rounded-sm px-3 py-2
                        text-xs font-mono text-arc-white/80 placeholder-arc-cyan/20
                        focus:outline-none focus:border-arc-cyan/60 focus:shadow-arc transition-all"
                      style={{ caretColor: '#00d4ff' }}
                    />
                    {input && (
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-arc-cyan/60 animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs font-mono text-arc-cyan/30">
                    Required for AI responses. Stored locally.
                  </p>
                </div>

                {/* Voice toggle */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-jarvis text-arc-cyan/70 tracking-widest">
                    VOICE OUTPUT
                  </label>
                  <div className="flex gap-2">
                    {['enabled', 'disabled'].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => setVoice(opt)}
                        className={`flex-1 py-2 text-xs font-jarvis tracking-widest rounded-sm border transition-all
                          ${voice === opt
                            ? 'border-arc-cyan/60 text-arc-cyan bg-arc-cyan/10'
                            : 'border-arc-cyan/20 text-arc-cyan/30 hover:border-arc-cyan/40'
                          }`}
                      >
                        {opt.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* System info */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-jarvis text-arc-cyan/70 tracking-widest">
                    SYSTEM STATUS
                  </label>
                  {[
                    { label: 'NEURAL CORE', value: 'ONLINE', ok: true },
                    { label: 'VOICE MODULE', value: voice === 'enabled' ? 'ACTIVE' : 'OFFLINE', ok: voice === 'enabled' },
                    { label: 'API LINK', value: input ? 'CONNECTED' : 'NO KEY', ok: !!input },
                    { label: 'SPEECH INPUT', value: 'READY', ok: true },
                  ].map(({ label, value, ok }) => (
                    <div key={label} className="flex items-center justify-between py-1 border-b border-arc-cyan/10">
                      <span className="text-xs font-mono text-arc-cyan/50">{label}</span>
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${ok ? 'bg-arc-cyan animate-pulse' : 'bg-arc-orange'}`} />
                        <span className={`text-xs font-mono ${ok ? 'text-arc-cyan/70' : 'text-arc-orange/70'}`}>{value}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Save button */}
                <motion.button
                  onClick={handleSave}
                  whileTap={{ scale: 0.97 }}
                  className="relative py-3 border border-arc-cyan/40 rounded-sm text-xs font-jarvis
                    tracking-widest text-arc-cyan hover:bg-arc-cyan/10 transition-all overflow-hidden"
                  style={{ boxShadow: saved ? '0 0 20px rgba(0,212,255,0.3)' : 'none' }}
                >
                  {saved ? (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-arc-cyan"
                    >
                      SAVED ✓
                    </motion.span>
                  ) : (
                    'SAVE CONFIGURATION'
                  )}
                  {/* Shimmer on hover */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-arc-cyan/5 to-transparent"
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  />
                </motion.button>

                <div className="mt-auto text-center">
                  <p className="text-xs font-mono text-arc-cyan/20">
                    J.A.R.V.I.S — STARK INDUSTRIES
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
