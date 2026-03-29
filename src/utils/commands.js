/**
 * Built-in command handlers for JARVIS.
 * Each command is matched by a regex against the user's transcript.
 * If matched, the handler runs (side effect) and returns a response string,
 * or returns null to fall through to the AI.
 */

export const BUILTIN_COMMANDS = [
  {
    pattern: /open\s+youtube/i,
    handler: () => {
      window.open('https://youtube.com', '_blank')
      return "Opening YouTube, Sir."
    },
  },
  {
    pattern: /open\s+google/i,
    handler: () => {
      window.open('https://google.com', '_blank')
      return "Navigating to Google."
    },
  },
  {
    pattern: /open\s+github/i,
    handler: () => {
      window.open('https://github.com', '_blank')
      return "Opening GitHub, Sir."
    },
  },
  {
    pattern: /open\s+maps?/i,
    handler: () => {
      window.open('https://maps.google.com', '_blank')
      return "Google Maps is now open."
    },
  },
  {
    pattern: /open\s+(https?:\/\/\S+)/i,
    handler: (match) => {
      window.open(match[1], '_blank')
      return `Navigating to ${match[1]}, Sir.`
    },
  },
  {
    pattern: /(?:set\s+)?(?:a\s+)?reminder\s+(?:to\s+)?(.+)\s+in\s+(\d+)\s+(minute|hour|second)s?/i,
    handler: (match) => {
      const task = match[1]
      const amount = parseInt(match[2])
      const unit = match[3].toLowerCase()
      const ms = { minute: 60000, hour: 3600000, second: 1000 }[unit] * amount
      setTimeout(() => {
        alert(`JARVIS Reminder: ${task}`)
      }, ms)
      return `Reminder set for "${task}" in ${amount} ${unit}${amount > 1 ? 's' : ''}, Sir.`
    },
  },
  {
    pattern: /what(?:'s|\s+is)\s+the\s+time/i,
    handler: () => {
      const t = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
      return `The current time is ${t}, Sir.`
    },
  },
  {
    pattern: /what(?:'s|\s+is)\s+the\s+date/i,
    handler: () => {
      const d = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
      return `Today is ${d}.`
    },
  },
  {
    pattern: /clear\s+(?:history|memory|conversation)/i,
    handler: (_, clearHistory) => {
      clearHistory?.()
      return "Conversation history cleared. Starting fresh, Sir."
    },
  },
]

/**
 * Try to match a transcript against built-in commands.
 * Returns the response string if matched, or null.
 */
export function tryBuiltinCommand(transcript, clearHistory) {
  for (const cmd of BUILTIN_COMMANDS) {
    const match = transcript.match(cmd.pattern)
    if (match) {
      return cmd.handler(match, clearHistory)
    }
  }
  return null
}
