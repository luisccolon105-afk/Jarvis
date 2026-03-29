import { motion, AnimatePresence } from 'framer-motion'
import { useState, useRef } from 'react'

// Mic icon
function MicIcon({ active }) {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="9" y="3" width="10" height="16" rx="5"
        fill={active ? '#00d4ff' : 'rgba(0,212,255,0.4)'}
        stroke={active ? '#00ffcc' : '#00d4ff'}
        strokeWidth="1.5"
      />
      <path d="M5 14c0 5 4 8 9 8s9-3 9-8" stroke={active ? '#00d4ff' : 'rgba(0,212,255,0.5)'}
        strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <line x1="14" y1="22" x2="14" y2="26" stroke={active ? '#00d4ff' : 'rgba(0,212,255,0.4)'}
        strokeWidth="1.5" strokeLinecap="round" />
      <line x1="10" y1="26" x2="18" y2="26" stroke={active ? '#00d4ff' : 'rgba(0,212,255,0.4)'}
        strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

// Waveform bars shown while listening
function Waveform() {
  return (
    <div className="flex items-end gap-1 h-8">
      {[0.4, 0.8, 1.0, 0.7, 0.9, 0.5, 0.85, 0.6].map((h, i) => (
        <motion.div
          key={i}
          className="w-1 bg-arc-cyan rounded-full"
          style={{ height: `${h * 100}%` }}
          animate={{ scaleY: [h * 0.3, h, h * 0.3] }}
          transition={{
            duration: 0.5 + i * 0.07,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.06,
          }}
        />
      ))}
    </div>
  )
}

export default function VoiceButton({ state, onStartListening, onStopListening, disabled }) {
  const isListening = state === 'listening'
  const isThinking = state === 'thinking'
  const isSpeaking = state === 'speaking'
  const isActive = isListening || isThinking || isSpeaking

  const handleClick = () => {
    if (disabled) return
    if (isListening) {
      onStopListening()
    } else if (state === 'idle') {
      onStartListening()
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Waveform above button */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <Waveform />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main button */}
      <motion.button
        onClick={handleClick}
        disabled={disabled || isThinking || isSpeaking}
        whileHover={!isActive ? { scale: 1.06 } : {}}
        whileTap={!isThinking && !isSpeaking ? { scale: 0.94 } : {}}
        className="relative flex items-center justify-center rounded-full outline-none focus:outline-none"
        style={{
          width: 72,
          height: 72,
          background: isListening
            ? 'radial-gradient(circle, rgba(0,255,200,0.15) 0%, rgba(0,50,80,0.8) 70%)'
            : 'radial-gradient(circle, rgba(0,100,180,0.2) 0%, rgba(0,20,40,0.9) 70%)',
          border: `1.5px solid ${isListening ? 'rgba(0,255,200,0.6)' : 'rgba(0,212,255,0.35)'}`,
          boxShadow: isListening
            ? '0 0 20px rgba(0,255,200,0.3), 0 0 40px rgba(0,212,255,0.15)'
            : '0 0 12px rgba(0,100,255,0.2)',
          cursor: isThinking || isSpeaking ? 'not-allowed' : 'pointer',
        }}
      >
        {/* Pulse ring when listening */}
        {isListening && (
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ border: '1px solid rgba(0,255,200,0.4)' }}
            animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          />
        )}

        <AnimatePresence mode="wait">
          {isThinking ? (
            <motion.div
              key="thinking"
              initial={{ opacity: 0, rotate: 0 }}
              animate={{ opacity: 1, rotate: 360 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
              className="w-6 h-6 border-2 border-transparent border-t-arc-cyan border-r-arc-cyan rounded-full"
            />
          ) : isSpeaking ? (
            <motion.div
              key="speaking"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-end gap-0.5 h-6"
            >
              {[1, 1.5, 1, 0.8, 1.2].map((h, i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-arc-orange rounded-full"
                  style={{ height: `${h * 14}px` }}
                  animate={{ scaleY: [h * 0.4, h, h * 0.4] }}
                  transition={{ duration: 0.3, repeat: Infinity, delay: i * 0.05 }}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div key="mic" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <MicIcon active={isListening} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Label */}
      <motion.span
        className="text-xs font-jarvis tracking-widest text-arc-cyan/60"
        animate={{ opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        {isListening ? 'LISTENING' : isThinking ? 'PROCESSING' : isSpeaking ? 'SPEAKING' : 'ACTIVATE'}
      </motion.span>

      {/* Keyboard hint */}
      {state === 'idle' && (
        <span className="text-xs font-mono text-arc-cyan/25 tracking-widest">[ SPACEBAR ]</span>
      )}
    </div>
  )
}
