import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

const COMMANDS = [
  { label: 'YouTube', icon: '▶', action: () => window.open('https://youtube.com', '_blank') },
  { label: 'Google', icon: '◎', action: () => window.open('https://google.com', '_blank') },
  { label: 'GitHub', icon: '⬡', action: () => window.open('https://github.com', '_blank') },
  { label: 'Maps', icon: '◈', action: () => window.open('https://maps.google.com', '_blank') },
]

export default function CommandBar({ onCommand }) {
  const [hovered, setHovered] = useState(null)

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-auto">
      <div className="flex items-center gap-2">
        {/* Left bracket */}
        <div className="flex items-center gap-1 text-arc-cyan/30">
          <div className="w-3 h-px bg-arc-cyan/30" />
          <div className="w-px h-3 bg-arc-cyan/30" />
        </div>

        {COMMANDS.map(({ label, icon, action }, i) => (
          <motion.button
            key={label}
            onClick={() => { action(); onCommand?.(label) }}
            onHoverStart={() => setHovered(i)}
            onHoverEnd={() => setHovered(null)}
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.94 }}
            className="relative flex items-center gap-2 px-4 py-2 text-xs font-jarvis tracking-widest
              border border-arc-cyan/20 rounded-sm transition-colors"
            style={{
              background: hovered === i ? 'rgba(0,212,255,0.08)' : 'rgba(2,8,16,0.7)',
              color: hovered === i ? '#00d4ff' : 'rgba(0,212,255,0.45)',
              borderColor: hovered === i ? 'rgba(0,212,255,0.5)' : 'rgba(0,212,255,0.15)',
              boxShadow: hovered === i ? '0 0 16px rgba(0,212,255,0.2)' : 'none',
            }}
          >
            <span style={{ filter: hovered === i ? 'drop-shadow(0 0 4px #00d4ff)' : 'none' }}>
              {icon}
            </span>
            {label}
            {/* Bottom glow line */}
            <AnimatePresence>
              {hovered === i && (
                <motion.div
                  className="absolute bottom-0 left-0 right-0 h-px bg-arc-cyan"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  exit={{ scaleX: 0 }}
                  style={{ boxShadow: '0 0 6px #00d4ff' }}
                />
              )}
            </AnimatePresence>
          </motion.button>
        ))}

        {/* Right bracket */}
        <div className="flex items-center gap-1 text-arc-cyan/30">
          <div className="w-px h-3 bg-arc-cyan/30" />
          <div className="w-3 h-px bg-arc-cyan/30" />
        </div>
      </div>

      {/* Keyboard hint */}
      <div className="text-center mt-2">
        <span className="text-xs font-mono text-arc-cyan/20 tracking-widest">QUICK LAUNCH</span>
      </div>
    </div>
  )
}
