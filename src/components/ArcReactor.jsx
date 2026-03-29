import { motion, useAnimation, AnimatePresence } from 'framer-motion'
import { useEffect, useRef } from 'react'

const STATE_CONFIG = {
  idle: {
    coreColor: '#00d4ff',
    coreGlow: 'rgba(0,212,255,0.35)',
    outerGlow: 'rgba(0,100,255,0.15)',
    ringSpeed: [8, 12, 16],
    pulseScale: [1, 1.04, 1],
    pulseDuration: 3,
  },
  listening: {
    coreColor: '#00ffcc',
    coreGlow: 'rgba(0,255,200,0.5)',
    outerGlow: 'rgba(0,200,150,0.2)',
    ringSpeed: [3, 5, 7],
    pulseScale: [1, 1.12, 1],
    pulseDuration: 0.8,
  },
  thinking: {
    coreColor: '#4488ff',
    coreGlow: 'rgba(68,136,255,0.5)',
    outerGlow: 'rgba(68,136,255,0.2)',
    ringSpeed: [2, 3, 5],
    pulseScale: [1, 1.06, 1],
    pulseDuration: 1.2,
  },
  speaking: {
    coreColor: '#ff6b35',
    coreGlow: 'rgba(255,107,53,0.5)',
    outerGlow: 'rgba(255,107,53,0.2)',
    ringSpeed: [4, 6, 9],
    pulseScale: [1, 1.15, 0.95, 1],
    pulseDuration: 0.4,
  },
}

function Ripple({ state }) {
  const ripples = state === 'listening' ? [0, 0.4, 0.8] : state === 'speaking' ? [0, 0.3] : []
  return (
    <>
      {ripples.map((delay, i) => (
        <motion.div
          key={i}
          className="absolute inset-0 rounded-full border border-arc-cyan pointer-events-none"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 2.8, opacity: 0 }}
          transition={{ duration: 1.6, delay, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}
    </>
  )
}

export default function ArcReactor({ state = 'idle' }) {
  const cfg = STATE_CONFIG[state] || STATE_CONFIG.idle

  return (
    <div className="relative flex items-center justify-center" style={{ width: 260, height: 260 }}>
      {/* Outer ambient glow */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 260,
          height: 260,
          background: `radial-gradient(circle, ${cfg.outerGlow} 0%, transparent 70%)`,
        }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: cfg.pulseDuration * 2, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Ripples */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-32 h-32">
          <Ripple state={state} />
        </div>
      </div>

      {/* SVG Rings */}
      <svg
        className="absolute"
        width="260"
        height="260"
        viewBox="0 0 260 260"
        style={{ overflow: 'visible' }}
      >
        <defs>
          <filter id="glow-filter">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-strong">
            <feGaussianBlur stdDeviation="6" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ring 1 — outermost, slow CW */}
        <motion.g
          style={{ transformOrigin: '130px 130px' }}
          animate={{ rotate: 360 }}
          transition={{ duration: cfg.ringSpeed[2], repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="130" cy="130" r="118" fill="none" stroke="rgba(0,212,255,0.2)" strokeWidth="1" />
          <circle cx="130" cy="12" r="3" fill="#00d4ff" filter="url(#glow-filter)" />
          <circle cx="248" cy="130" r="2" fill="#00d4ff" opacity="0.5" />
          {/* Dashes */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => {
            const rad = (angle * Math.PI) / 180
            const x1 = 130 + 112 * Math.cos(rad)
            const y1 = 130 + 112 * Math.sin(rad)
            const x2 = 130 + 120 * Math.cos(rad)
            const y2 = 130 + 120 * Math.sin(rad)
            return (
              <line key={angle} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="rgba(0,212,255,0.4)" strokeWidth="1.5" />
            )
          })}
        </motion.g>

        {/* Ring 2 — medium, CCW */}
        <motion.g
          style={{ transformOrigin: '130px 130px' }}
          animate={{ rotate: -360 }}
          transition={{ duration: cfg.ringSpeed[1], repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="130" cy="130" r="95" fill="none" stroke="rgba(0,170,255,0.25)" strokeWidth="1.5"
            strokeDasharray="8 6" />
          <circle cx="130" cy="35" r="4" fill="#0088ff" filter="url(#glow-filter)" />
          <circle cx="130" cy="225" r="2.5" fill="#00d4ff" opacity="0.6" />
          {/* Arc segment highlight */}
          <path
            d={describeArc(130, 130, 95, 0, 60)}
            fill="none"
            stroke="rgba(0,212,255,0.5)"
            strokeWidth="2.5"
            filter="url(#glow-filter)"
          />
        </motion.g>

        {/* Ring 3 — inner, CW fast */}
        <motion.g
          style={{ transformOrigin: '130px 130px' }}
          animate={{ rotate: 360 }}
          transition={{ duration: cfg.ringSpeed[0], repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="130" cy="130" r="70" fill="none" stroke="rgba(0,212,255,0.3)" strokeWidth="2"
            strokeDasharray="4 8" />
          <circle cx="130" cy="60" r="3.5" fill="#00d4ff" filter="url(#glow-filter)" />
          <path
            d={describeArc(130, 130, 70, 0, 90)}
            fill="none"
            stroke="rgba(0,212,255,0.6)"
            strokeWidth="2"
            filter="url(#glow-filter)"
          />
          <path
            d={describeArc(130, 130, 70, 180, 270)}
            fill="none"
            stroke="rgba(0,150,255,0.4)"
            strokeWidth="1.5"
          />
        </motion.g>

        {/* Thinking segments — only visible in thinking state */}
        {state === 'thinking' && (
          <motion.g
            style={{ transformOrigin: '130px 130px' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          >
            {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((angle, i) => (
              <path
                key={i}
                d={describeArc(130, 130, 82, angle, angle + 28)}
                fill="none"
                stroke={i % 2 === 0 ? 'rgba(68,136,255,0.8)' : 'rgba(0,212,255,0.3)'}
                strokeWidth={i % 2 === 0 ? 3 : 1.5}
                filter={i % 2 === 0 ? 'url(#glow-filter)' : undefined}
              />
            ))}
          </motion.g>
        )}

        {/* Core hex frame */}
        <polygon
          points={hexPoints(130, 130, 42)}
          fill="none"
          stroke="rgba(0,212,255,0.35)"
          strokeWidth="1.5"
          filter="url(#glow-filter)"
        />
        <motion.polygon
          points={hexPoints(130, 130, 42)}
          fill="none"
          stroke="rgba(0,212,255,0.6)"
          strokeWidth="1"
          animate={{ rotate: [0, 30, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '130px 130px' }}
        />
      </svg>

      {/* Core orb */}
      <motion.div
        className="absolute rounded-full flex items-center justify-center"
        style={{
          width: 72,
          height: 72,
          background: `radial-gradient(circle at 40% 35%, white, ${cfg.coreColor}, ${cfg.coreGlow})`,
          boxShadow: `0 0 30px ${cfg.coreGlow}, 0 0 60px ${cfg.coreGlow}, 0 0 100px ${cfg.outerGlow}`,
        }}
        animate={{ scale: cfg.pulseScale }}
        transition={{ duration: cfg.pulseDuration, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Inner triangle / arc reactor detail */}
        <svg width="36" height="36" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
          <circle cx="18" cy="18" r="10" fill="rgba(0,180,255,0.2)" />
          <circle cx="18" cy="18" r="5" fill="rgba(255,255,255,0.9)" />
          {/* Spokes */}
          {[0, 60, 120, 180, 240, 300].map((a) => {
            const rad = (a * Math.PI) / 180
            return (
              <line
                key={a}
                x1={18 + 5 * Math.cos(rad)}
                y1={18 + 5 * Math.sin(rad)}
                x2={18 + 13 * Math.cos(rad)}
                y2={18 + 13 * Math.sin(rad)}
                stroke="rgba(255,255,255,0.5)"
                strokeWidth="1"
              />
            )
          })}
        </svg>
      </motion.div>
    </div>
  )
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const toRad = (deg) => (deg * Math.PI) / 180
  const x1 = cx + r * Math.cos(toRad(startAngle))
  const y1 = cy + r * Math.sin(toRad(startAngle))
  const x2 = cx + r * Math.cos(toRad(endAngle))
  const y2 = cy + r * Math.sin(toRad(endAngle))
  const large = endAngle - startAngle > 180 ? 1 : 0
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`
}

function hexPoints(cx, cy, r) {
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 6
    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`
  }).join(' ')
}
