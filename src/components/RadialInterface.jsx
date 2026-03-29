import { motion } from 'framer-motion'

const DATA_LABELS = [
  { angle: 30, r: 175, text: 'SYS: ONLINE', short: true },
  { angle: 75, r: 165, text: 'NET: 142ms', short: true },
  { angle: 150, r: 172, text: 'CPU: 12%', short: true },
  { angle: 210, r: 170, text: 'MEM: 4.2GB', short: true },
  { angle: 280, r: 168, text: 'AI: READY', short: true },
  { angle: 330, r: 175, text: 'SEC: LOCKED', short: true },
]

function polarToXY(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

export default function RadialInterface({ state = 'idle' }) {
  const cx = 230
  const cy = 230
  const size = 460

  return (
    <svg
      className="absolute pointer-events-none"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <filter id="outer-glow">
          <feGaussianBlur stdDeviation="4" result="cb" />
          <feMerge><feMergeNode in="cb" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="text-glow">
          <feGaussianBlur stdDeviation="2" result="cb" />
          <feMerge><feMergeNode in="cb" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Outermost static ring */}
      <circle cx={cx} cy={cy} r={218} fill="none" stroke="rgba(0,212,255,0.08)" strokeWidth="1" />
      <circle cx={cx} cy={cy} r={200} fill="none" stroke="rgba(0,212,255,0.12)" strokeWidth="0.5"
        strokeDasharray="3 9" />

      {/* Spinning outer arc ring */}
      <motion.g style={{ transformOrigin: `${cx}px ${cy}px` }}
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx={cx} cy={cy} r={210} fill="none" stroke="rgba(0,150,255,0.15)" strokeWidth="1.5"
          strokeDasharray="40 20 10 20" />
        {/* 4 corner markers */}
        {[0, 90, 180, 270].map((a) => {
          const p = polarToXY(cx, cy, 210, a)
          return (
            <g key={a}>
              <circle cx={p.x} cy={p.y} r="4" fill="rgba(0,212,255,0.15)" stroke="#00d4ff" strokeWidth="1" />
              <circle cx={p.x} cy={p.y} r="2" fill="#00d4ff" filter="url(#outer-glow)" />
            </g>
          )
        })}
      </motion.g>

      {/* CCW ring with segment highlights */}
      <motion.g style={{ transformOrigin: `${cx}px ${cy}px` }}
        animate={{ rotate: -360 }}
        transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx={cx} cy={cy} r={190} fill="none" stroke="rgba(0,212,255,0.08)" strokeWidth="1" />
        {/* Accent arcs */}
        {[0, 120, 240].map((a) => (
          <path key={a}
            d={arc(cx, cy, 190, a, a + 55)}
            fill="none"
            stroke="rgba(0,212,255,0.35)"
            strokeWidth="2.5"
            filter="url(#outer-glow)"
          />
        ))}
      </motion.g>

      {/* Data label ring */}
      <motion.g style={{ transformOrigin: `${cx}px ${cy}px` }}
        animate={{ rotate: [0, 1, -1, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      >
        {DATA_LABELS.map(({ angle, r, text }) => {
          const p = polarToXY(cx, cy, r, angle)
          const lineStart = polarToXY(cx, cy, r - 14, angle)
          const lineEnd = polarToXY(cx, cy, r - 6, angle)
          return (
            <g key={angle}>
              <line x1={lineStart.x} y1={lineStart.y} x2={lineEnd.x} y2={lineEnd.y}
                stroke="rgba(0,212,255,0.4)" strokeWidth="1" />
              <circle cx={p.x} cy={p.y} r="1.5" fill="rgba(0,212,255,0.6)" />
              <text
                x={p.x + 6} y={p.y + 4}
                fontSize="8"
                fill="rgba(0,212,255,0.55)"
                fontFamily="'Share Tech Mono', monospace"
                filter="url(#text-glow)"
              >
                {text}
              </text>
            </g>
          )
        })}
      </motion.g>

      {/* Orbital dot — circles the entire ring */}
      <motion.g style={{ transformOrigin: `${cx}px ${cy}px` }}
        animate={{ rotate: 360 }}
        transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
      >
        {(() => {
          const p = polarToXY(cx, cy, 200, 0)
          return (
            <>
              <circle cx={p.x} cy={p.y} r="5" fill="rgba(0,212,255,0.2)" />
              <circle cx={p.x} cy={p.y} r="3" fill="#00d4ff" filter="url(#outer-glow)" />
              {/* Trail */}
              <path d={arc(cx, cy, 200, 330, 360)} fill="none" stroke="rgba(0,212,255,0.4)" strokeWidth="2" />
              <path d={arc(cx, cy, 200, 300, 330)} fill="none" stroke="rgba(0,212,255,0.15)" strokeWidth="1.5" />
            </>
          )
        })()}
      </motion.g>

      {/* Secondary orbital dot — opposite direction */}
      <motion.g style={{ transformOrigin: `${cx}px ${cy}px` }}
        animate={{ rotate: -360 }}
        transition={{ duration: 9, repeat: Infinity, ease: 'linear' }}
      >
        {(() => {
          const p = polarToXY(cx, cy, 190, 0)
          return (
            <>
              <circle cx={p.x} cy={p.y} r="4" fill="rgba(255,107,53,0.2)" />
              <circle cx={p.x} cy={p.y} r="2.5" fill="#ff6b35" filter="url(#outer-glow)" />
            </>
          )
        })()}
      </motion.g>

      {/* Corner bracket decorations */}
      {[
        { cx: cx - 190, cy: cy - 190, rotate: 0 },
        { cx: cx + 190, cy: cy - 190, rotate: 90 },
        { cx: cx + 190, cy: cy + 190, rotate: 180 },
        { cx: cx - 190, cy: cy + 190, rotate: 270 },
      ].map(({ cx: bx, cy: by, rotate }, i) => (
        <g key={i} transform={`translate(${bx},${by}) rotate(${rotate})`}>
          <line x1="0" y1="0" x2="20" y2="0" stroke="rgba(0,212,255,0.4)" strokeWidth="1.5" />
          <line x1="0" y1="0" x2="0" y2="20" stroke="rgba(0,212,255,0.4)" strokeWidth="1.5" />
        </g>
      ))}

      {/* State indicator arcs */}
      {state === 'listening' && (
        <>
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={cx} cy={cy} r={140 + i * 25}
              fill="none"
              stroke="rgba(0,255,200,0.15)"
              strokeWidth="2"
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: [1, 1.05, 1], opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 0.8, delay: i * 0.2, repeat: Infinity }}
              style={{ transformOrigin: `${cx}px ${cy}px` }}
            />
          ))}
        </>
      )}
    </svg>
  )
}

function arc(cx, cy, r, startDeg, endDeg) {
  const toRad = (d) => ((d - 90) * Math.PI) / 180
  const x1 = cx + r * Math.cos(toRad(startDeg))
  const y1 = cy + r * Math.sin(toRad(startDeg))
  const x2 = cx + r * Math.cos(toRad(endDeg))
  const y2 = cy + r * Math.sin(toRad(endDeg))
  const large = endDeg - startDeg > 180 ? 1 : 0
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`
}
