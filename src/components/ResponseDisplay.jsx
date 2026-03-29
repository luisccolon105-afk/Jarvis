import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

function TypewriterText({ text, onDone }) {
  const [displayed, setDisplayed] = useState('')
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    setDisplayed('')
    setIdx(0)
  }, [text])

  useEffect(() => {
    if (idx >= text.length) {
      onDone?.()
      return
    }
    const t = setTimeout(() => {
      setDisplayed((p) => p + text[idx])
      setIdx((i) => i + 1)
    }, 18)
    return () => clearTimeout(t)
  }, [idx, text, onDone])

  return (
    <span>
      {displayed}
      {idx < text.length && (
        <motion.span
          className="inline-block w-2 h-4 bg-arc-cyan ml-0.5 align-middle"
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
        />
      )}
    </span>
  )
}

export default function ResponseDisplay({ transcript, response, state, onTypeDone }) {
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [response])

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-2xl px-4 pointer-events-none select-none">
      {/* Transcript / Input line */}
      <AnimatePresence mode="wait">
        {transcript && (
          <motion.div
            key={transcript}
            className="flex items-center gap-3"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <span className="text-xs font-jarvis text-arc-cyan/50 tracking-widest">INPUT</span>
            <div className="h-px w-8 bg-arc-cyan/30" />
            <p className="text-sm font-mono text-arc-white/70 text-glow-sm tracking-wide">
              {transcript}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Response display */}
      <AnimatePresence mode="wait">
        {(state === 'thinking' || state === 'speaking' || response) && (
          <motion.div
            key={response || 'thinking'}
            className="relative w-full"
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.4 }}
          >
            {/* Panel frame */}
            <div className="glass-panel rounded-sm p-4 relative overflow-hidden">
              {/* Corner brackets */}
              {[
                'top-0 left-0 border-t border-l',
                'top-0 right-0 border-t border-r',
                'bottom-0 left-0 border-b border-l',
                'bottom-0 right-0 border-b border-r',
              ].map((cls, i) => (
                <div key={i} className={`absolute w-4 h-4 ${cls} border-arc-cyan/50`} />
              ))}

              {/* Header */}
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-1.5 rounded-full bg-arc-cyan animate-pulse" />
                <span className="text-xs font-jarvis text-arc-cyan/70 tracking-widest">
                  J.A.R.V.I.S OUTPUT
                </span>
                <div className="flex-1 h-px bg-arc-cyan/20" />
                <span className="text-xs font-mono text-arc-cyan/40">
                  {new Date().toLocaleTimeString()}
                </span>
              </div>

              {/* Thinking state */}
              {state === 'thinking' && !response && (
                <div className="flex items-center gap-3 py-2">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-6 bg-arc-cyan rounded-full"
                      animate={{ scaleY: [0.3, 1, 0.3], opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 0.8, delay: i * 0.12, repeat: Infinity }}
                    />
                  ))}
                  <span className="text-xs font-mono text-arc-cyan/50 ml-2 tracking-widest">
                    PROCESSING...
                  </span>
                </div>
              )}

              {/* Response text */}
              {response && (
                <div ref={scrollRef} className="response-text">
                  <p className="text-sm font-mono text-arc-white/90 leading-relaxed tracking-wide text-glow-sm">
                    {state === 'speaking'
                      ? <TypewriterText text={response} onDone={onTypeDone} />
                      : response
                    }
                  </p>
                </div>
              )}

              {/* Scan line effect */}
              {state === 'speaking' && (
                <motion.div
                  className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-arc-cyan/40 to-transparent pointer-events-none"
                  animate={{ top: ['0%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Idle hint */}
      <AnimatePresence>
        {state === 'idle' && !response && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-xs font-jarvis text-arc-cyan/40 tracking-widest text-center"
          >
            AWAITING INPUT
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
