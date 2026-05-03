/**
 * OpenRouter API client for LLM calls
 * Using Claude Opus 4.7 with adaptive thinking
 */

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1'

export interface OpenRouterMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface OpenRouterOptions {
  model?: string
  temperature?: number
  max_tokens?: number
  thinking?: {
    type: 'adaptive'
    display?: 'omitted' | 'summarized'
  }
  output_config?: {
    effort?: 'low' | 'medium' | 'high' | 'xhigh' | 'max'
  }
}

export interface OpenRouterResponse {
  id: string
  model: string
  choices: Array<{
    message: {
      role: string
      content: string
    }
    finish_reason: string
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export async function callOpenRouter(
  messages: OpenRouterMessage[],
  options: OpenRouterOptions = {}
): Promise<OpenRouterResponse> {
  const {
    model = 'anthropic/claude-opus-4-7',
    temperature,
    max_tokens = 4096,
    thinking = { type: 'adaptive', display: 'summarized' },
    output_config = { effort: 'xhigh' }
  } = options

  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'Arine Research Platform'
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens,
      ...(temperature !== undefined && { temperature }),
      thinking,
      output_config
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenRouter API error: ${response.status} - ${error}`)
  }

  return response.json()
}

export async function streamOpenRouter(
  messages: OpenRouterMessage[],
  options: OpenRouterOptions = {},
  onChunk: (chunk: string) => void
): Promise<void> {
  const {
    model = 'anthropic/claude-opus-4-7',
    temperature,
    max_tokens = 4096,
    thinking = { type: 'adaptive', display: 'summarized' },
    output_config = { effort: 'xhigh' }
  } = options

  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'Arine Research Platform'
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens,
      ...(temperature !== undefined && { temperature }),
      thinking,
      output_config,
      stream: true
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OpenRouter API error: ${response.status} - ${error}`)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body')

  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed === 'data: [DONE]') continue
      if (!trimmed.startsWith('data: ')) continue

      try {
        const json = JSON.parse(trimmed.slice(6))
        const content = json.choices?.[0]?.delta?.content
        if (content) onChunk(content)
      } catch (e) {
        // Skip malformed JSON
      }
    }
  }
}
