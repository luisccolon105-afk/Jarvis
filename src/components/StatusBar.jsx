import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

function Clock() {
  const [time, setTime] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="font-mono text-xs text-arc-cyan/60">
      {time.toLocaleTimeString('en-US', { hour12: false })}
    </span>
  )
}

export default function StatusBar({ state }) {
  const stateLabel = {
    idle: 'STANDBY',
    listening: 'INPUT ACTIVE',
    thinking: 'PROCESSING',
    speaking: 'OUTPUT ACTIVE',
  }[state] || 'STANDBY'

  const stateColor = {
    idle: 'rgba(0,212,255,0.4)',
    listening: '#00ffcc',
    thinking: '#4488ff',
    speaking: '#ff6b35',
  }[state] || 'rgba(0,212,255,0.4)'

  return (
    <div className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-6 py-3 pointer-events-none">
      {/* Left: Branding */}
      <motion.div
        className="flex items-center gap-3"
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 4, repeat: Infinity }}
      >
        <div className="w-1.5 h-1.5 rounded-full bg-arc-cyan animate-pulse" />
        <span className="font-jarvis text-xs tracking-[0.3em] text-arc-cyan/80 text-glow-sm">
          J.A.R.V.I.S
        </span>
        <div className="h-3 w-px bg-arc-cyan/30" />
        <span className="font-mono text-xs text-arc-cyan/40 tracking-widest">
          STARK AI v3.0
        </span>
      </motion.div>

      {/* Center: State indicator */}
      <div className="flex items-center gap-2">
        <motion.div
          className="w-2 h-2 rounded-full"
          style={{ background: stateColor, boxShadow: `0 0 8px ${stateColor}` }}
          animate={{ scale: state !== 'idle' ? [1, 1.3, 1] : 1, opacity: state !== 'idle' ? [0.8, 1, 0.8] : 0.5 }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />
        <span className="font-jarvis text-xs tracking-widest" style={{ color: stateColor }}>
          {stateLabel}
        </span>
      </div>

      {/* Right: Clock + Indicators */}
      <div className="flex items-center gap-4">
        {['NET', 'AI', 'PWR'].map((label) => (
          <div key={label} className="flex items-center gap-1.5">
            <motion.div
              className="w-1 h-1 rounded-full bg-arc-cyan"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, delay: Math.random() }}
            />
            <span className="font-mono text-xs text-arc-cyan/40">{label}</span>
          </div>
        ))}
        <div className="h-3 w-px bg-arc-cyan/20" />
        <Clock />
      </div>
    </div>
  )
}
