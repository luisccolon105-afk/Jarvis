import { useState, useEffect, useCallback, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

import ParticleField from './components/ParticleField'
import ArcReactor from './components/ArcReactor'
import RadialInterface from './components/RadialInterface'
import ResponseDisplay from './components/ResponseDisplay'
import VoiceButton from './components/VoiceButton'
import SettingsPanel from './components/SettingsPanel'
import StatusBar from './components/StatusBar'
import CommandBar from './components/CommandBar'

import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { useTextToSpeech } from './hooks/useTextToSpeech'
import { useJarvisAI } from './hooks/useJarvisAI'
import { tryBuiltinCommand } from './utils/commands'

// Startup sequence messages
const BOOT_MESSAGES = [
  'INITIALIZING NEURAL NETWORK...',
  'LOADING LANGUAGE MODELS...',
  'CALIBRATING VOICE MODULE...',
  'ESTABLISHING SECURE CONNECTION...',
  'J.A.R.V.I.S ONLINE.',
]

function BootSequence({ onComplete }) {
  const [lineIndex, setLineIndex] = useState(0)

  useEffect(() => {
    if (lineIndex >= BOOT_MESSAGES.length) {
      const t = setTimeout(onComplete, 600)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setLineIndex((i) => i + 1), 320)
    return () => clearTimeout(t)
  }, [lineIndex, onComplete])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-2"
      style={{ background: '#020810' }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <motion.div
        className="w-24 h-24 rounded-full mb-8"
        style={{
          background: 'radial-gradient(circle at 40% 35%, white, #00d4ff, rgba(0,100,255,0.3))',
          boxShadow: '0 0 40px rgba(0,212,255,0.5), 0 0 80px rgba(0,100,255,0.3)',
        }}
        animate={{ scale: [0.8, 1.1, 1], opacity: [0, 1, 1] }}
        transition={{ duration: 0.6 }}
      />
      {BOOT_MESSAGES.slice(0, lineIndex).map((msg, i) => (
        <motion.p
          key={i}
          className="font-jarvis text-xs tracking-widest text-glow-sm"
          style={{ color: i === lineIndex - 1 ? '#00d4ff' : 'rgba(0,212,255,0.4)' }}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          {msg}
        </motion.p>
      ))}
    </motion.div>
  )
}

export default function App() {
  const [booted, setBooted] = useState(false)
  const [state, setState] = useState('idle') // idle | listening | thinking | speaking
  const [transcript, setTranscript] = useState('')
  const [response, setResponse] = useState('')
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('jarvis_api_key') || '')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(true)

  const { sendMessage, clearHistory } = useJarvisAI({ apiKey })

  const handleTTSEnd = useCallback(() => {
    setState('idle')
  }, [])

  const handleTTSStart = useCallback(() => {
    setState('speaking')
  }, [])

  const { speak, cancel } = useTextToSpeech({
    onStart: handleTTSStart,
    onEnd: handleTTSEnd,
    enabled: voiceEnabled,
  })

  const handleTypeDone = useCallback(() => {
    // When typewriter finishes and no TTS, go idle
    if (!voiceEnabled) {
      setTimeout(() => setState('idle'), 2000)
    }
  }, [voiceEnabled])

  const processInput = useCallback(async (text) => {
    if (!text.trim()) return
    setTranscript(text)
    setState('thinking')
    setResponse('')

    // Try built-in commands first
    const builtinResponse = tryBuiltinCommand(text, clearHistory)
    if (builtinResponse) {
      setResponse(builtinResponse)
      setState('speaking')
      speak(builtinResponse)
      return
    }

    // Otherwise send to AI
    const reply = await sendMessage(text)
    setResponse(reply)
    setState('speaking')
    speak(reply)
  }, [sendMessage, speak, clearHistory])

  const handleSpeechResult = useCallback((text) => {
    processInput(text)
  }, [processInput])

  const handleSpeechEnd = useCallback(() => {
    // If we got a result, processInput was called; otherwise just go idle
    if (state === 'listening') {
      setState('idle')
    }
  }, [state])

  const { start: startListening, stop: stopListening, isListening, interimTranscript } =
    useSpeechRecognition({
      onResult: handleSpeechResult,
      onEnd: handleSpeechEnd,
    })

  const handleStartListening = useCallback(() => {
    if (state !== 'idle') return
    cancel()
    setTranscript('')
    setResponse('')
    setState('listening')
    startListening()
  }, [state, cancel, startListening])

  const handleStopListening = useCallback(() => {
    stopListening()
    setState('idle')
  }, [stopListening])

  // Keyboard: Spacebar to toggle listening, Escape to cancel
  useEffect(() => {
    const handler = (e) => {
      if (settingsOpen) return
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault()
        if (state === 'idle') handleStartListening()
        else if (state === 'listening') handleStopListening()
      }
      if (e.code === 'Escape') {
        cancel()
        stopListening()
        setState('idle')
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [state, settingsOpen, handleStartListening, handleStopListening, cancel, stopListening])

  const handleSaveApiKey = useCallback((key) => {
    setApiKey(key)
    localStorage.setItem('jarvis_api_key', key)
  }, [])

  // Display transcript: prefer real interim speech, then committed
  const displayTranscript = isListening && interimTranscript ? interimTranscript : transcript

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden"
      style={{ background: '#020810' }}>

      {/* Boot sequence */}
      <AnimatePresence>
        {!booted && <BootSequence onComplete={() => setBooted(true)} />}
      </AnimatePresence>

      {/* Scanline overlay */}
      <div className="scanline animate-flicker" />

      {/* Particle background */}
      <ParticleField />

      {/* Status bar */}
      <StatusBar state={state} />

      {/* Settings */}
      <SettingsPanel
        apiKey={apiKey}
        onSave={handleSaveApiKey}
        isOpen={settingsOpen}
        onToggle={() => setSettingsOpen((o) => !o)}
      />

      {/* Main layout */}
      <div className="relative z-10 flex flex-col items-center justify-center gap-8 w-full h-full px-8">

        {/* Radial interface layer */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <RadialInterface state={state} />
        </div>

        {/* Response display — above core */}
        <div className="relative z-20 flex flex-col items-center w-full" style={{ marginBottom: '-2rem' }}>
          <ResponseDisplay
            transcript={displayTranscript}
            response={response}
            state={state}
            onTypeDone={handleTypeDone}
          />
        </div>

        {/* Arc Reactor — center */}
        <div className="relative z-20">
          <ArcReactor state={state} />
        </div>

        {/* Voice button — below core */}
        <div className="relative z-20 mt-2">
          <VoiceButton
            state={state}
            onStartListening={handleStartListening}
            onStopListening={handleStopListening}
          />
        </div>

        {/* Text input fallback */}
        <TextInput
          onSubmit={processInput}
          disabled={state !== 'idle'}
          state={state}
        />
      </div>

      {/* Command bar */}
      <CommandBar onCommand={(label) => processInput(`open ${label}`)} />

      {/* No API key warning */}
      <AnimatePresence>
        {booted && !apiKey && (
          <motion.div
            className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 1 }}
          >
            <div className="glass-panel px-4 py-2 rounded-sm flex items-center gap-3">
              <div className="w-1.5 h-1.5 rounded-full bg-arc-orange animate-pulse" />
              <span className="text-xs font-mono text-arc-orange/80 tracking-wide">
                No API key detected — open CONFIG to add yours
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Text input fallback for non-voice browsers
function TextInput({ onSubmit, disabled, state }) {
  const [value, setValue] = useState('')
  const [focused, setFocused] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!value.trim() || disabled) return
    onSubmit(value.trim())
    setValue('')
  }

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="relative z-20 flex items-center gap-2 w-full max-w-lg"
      animate={{ opacity: focused ? 1 : 0.6 }}
    >
      <div
        className="flex-1 relative"
        style={{
          border: `1px solid ${focused ? 'rgba(0,212,255,0.5)' : 'rgba(0,212,255,0.15)'}`,
          borderRadius: '2px',
          background: 'rgba(0,20,40,0.5)',
          boxShadow: focused ? '0 0 16px rgba(0,212,255,0.15)' : 'none',
          transition: 'all 0.2s',
        }}
      >
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-arc-cyan/30">
          &gt;
        </span>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          disabled={disabled}
          placeholder="Type a command or question..."
          className="w-full bg-transparent pl-7 pr-3 py-2 text-xs font-mono text-arc-white/80
            placeholder-arc-cyan/20 outline-none"
          style={{ caretColor: '#00d4ff' }}
        />
      </div>
      <motion.button
        type="submit"
        disabled={!value.trim() || disabled}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        className="px-4 py-2 text-xs font-jarvis tracking-widest border border-arc-cyan/25
          text-arc-cyan/60 hover:text-arc-cyan hover:border-arc-cyan/50 transition-all rounded-sm"
        style={{ background: 'rgba(0,20,40,0.5)' }}
      >
        SEND
      </motion.button>
    </motion.form>
  )
}
