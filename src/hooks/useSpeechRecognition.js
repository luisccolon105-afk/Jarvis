import { useRef, useState, useCallback } from 'react'

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

export function useSpeechRecognition({ onResult, onEnd }) {
  const recogRef = useRef(null)
  const [isListening, setIsListening] = useState(false)
  const [interimTranscript, setInterimTranscript] = useState('')
  const supported = !!SpeechRecognition

  const start = useCallback(() => {
    if (!supported) {
      console.warn('SpeechRecognition not supported in this browser.')
      return
    }
    if (recogRef.current) {
      recogRef.current.abort()
    }

    const recog = new SpeechRecognition()
    recog.continuous = false
    recog.interimResults = true
    recog.lang = 'en-US'
    recog.maxAlternatives = 1

    recog.onstart = () => setIsListening(true)

    recog.onresult = (e) => {
      let interim = ''
      let final = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) {
          final += t
        } else {
          interim += t
        }
      }
      setInterimTranscript(interim)
      if (final) {
        onResult?.(final.trim())
        setInterimTranscript('')
      }
    }

    recog.onerror = (e) => {
      console.error('Speech recognition error:', e.error)
      setIsListening(false)
      setInterimTranscript('')
      onEnd?.()
    }

    recog.onend = () => {
      setIsListening(false)
      setInterimTranscript('')
      onEnd?.()
    }

    recogRef.current = recog
    recog.start()
  }, [supported, onResult, onEnd])

  const stop = useCallback(() => {
    recogRef.current?.stop()
    setIsListening(false)
    setInterimTranscript('')
  }, [])

  return { start, stop, isListening, interimTranscript, supported }
}
