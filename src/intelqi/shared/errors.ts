// The text of a server refusal, from either request style: `call` gives a
// list of messages, `useCall` gives the message on the error itself.
export function errorText(error: unknown, fallback: string): string {
  const value = error as { messages?: unknown[]; message?: unknown } | null
  const first = value?.messages?.find((message) => typeof message === 'string' && message.trim())
  if (typeof first === 'string') return first
  if (typeof value?.message === 'string' && value.message.trim()) return value.message
  return fallback
}

export function errorType(error: unknown): string | undefined {
  const value = error as { exc_type?: string; type?: string } | null
  return value?.exc_type ?? value?.type
}
