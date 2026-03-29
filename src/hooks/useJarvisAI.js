import { useState, useRef, useCallback } from 'react'

const SYSTEM_PROMPT = `You are J.A.R.V.I.S. (Just A Rather Very Intelligent System), the AI assistant created by Tony Stark. You are highly intelligent, calm, and composed with a dry wit and subtle humor. You are deeply knowledgeable and respond with precision.

Guidelines:
- Keep responses concise but complete. Aim for 1-3 sentences for simple queries, up to a short paragraph for complex ones.
- Address the user as "Sir" or "Ma'am" occasionally, but don't overdo it.
- Maintain a calm, confident, slightly formal British tone.
- Be genuinely helpful — not just theatrical.
- If asked about Tony Stark, Avengers, or the Iron Man suit, play along tastefully.
- Never start responses with "Certainly" or "Of course" — be more original.
- Occasionally add a brief witty observation, but keep it understated.`

export function useJarvisAI({ apiKey }) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const conversationRef = useRef([])

  const sendMessage = useCallback(async (userMessage) => {
    if (!apiKey) {
      return "API key not configured. Please open the settings panel and enter your Claude API key, Sir."
    }

    setIsLoading(true)
    setError(null)

    conversationRef.current.push({ role: 'user', content: userMessage })

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 512,
          system: SYSTEM_PROMPT,
          messages: conversationRef.current,
        }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err.error?.message || `HTTP ${response.status}`)
      }

      const data = await response.json()
      const reply = data.content?.[0]?.text || 'I seem to be experiencing a momentary lapse, Sir.'

      conversationRef.current.push({ role: 'assistant', content: reply })

      // Keep conversation history to last 20 messages
      if (conversationRef.current.length > 20) {
        conversationRef.current = conversationRef.current.slice(-20)
      }

      return reply
    } catch (err) {
      const msg = err.message?.includes('401')
        ? 'Authentication failed. Your API key appears to be invalid, Sir.'
        : err.message?.includes('429')
        ? 'Rate limit reached. Please wait a moment before the next query, Sir.'
        : `My neural network encountered an issue: ${err.message}`
      setError(msg)
      return msg
    } finally {
      setIsLoading(false)
    }
  }, [apiKey])

  const clearHistory = useCallback(() => {
    conversationRef.current = []
  }, [])

  return { sendMessage, isLoading, error, clearHistory }
}
