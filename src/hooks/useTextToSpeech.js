import { useCallback, useRef } from 'react'

export function useTextToSpeech({ onStart, onEnd, enabled = true }) {
  const utterRef = useRef(null)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  const speak = useCallback((text) => {
    if (!supported || !enabled || !text) {
      onEnd?.()
      return
    }

    // Cancel any current speech
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    utterance.pitch = 0.85
    utterance.volume = 1.0
    utterance.lang = 'en-US'

    // Prefer a deep male voice if available
    const voices = window.speechSynthesis.getVoices()
    const preferred = voices.find(
      (v) => v.name.toLowerCase().includes('daniel') ||
             v.name.toLowerCase().includes('google uk english male') ||
             v.name.toLowerCase().includes('alex')
    )
    if (preferred) utterance.voice = preferred

    utterance.onstart = () => onStart?.()
    utterance.onend = () => onEnd?.()
    utterance.onerror = () => onEnd?.()

    utterRef.current = utterance
    window.speechSynthesis.speak(utterance)
  }, [supported, enabled, onStart, onEnd])

  const cancel = useCallback(() => {
    if (supported) window.speechSynthesis.cancel()
  }, [supported])

  return { speak, cancel, supported }
}
