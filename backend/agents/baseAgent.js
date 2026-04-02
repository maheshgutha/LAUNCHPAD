import Anthropic from '@anthropic-ai/sdk'

let _client = null
function getClient() {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
      throw new Error('ANTHROPIC_API_KEY not set in .env file')
    }
    _client = new Anthropic({ apiKey })
  }
  return _client
}

export async function runAgent({ role, goal, context, previousOutputs = {} }) {
  const client = getClient()

  const systemPrompt = `You are a ${role} agent in a startup product launch AI system.
Your goal: ${goal}
IMPORTANT: Respond ONLY with valid JSON. No markdown code blocks, no explanation text outside JSON.
Be specific, actionable, and realistic. Use the context deeply.`

  const userContent = `Product idea context:
${JSON.stringify(context, null, 2)}

Previous agent outputs:
${JSON.stringify(previousOutputs, null, 2)}

Respond with your complete analysis as a JSON object.`

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    system: systemPrompt,
    messages: [{ role: 'user', content: userContent }]
  })

  const text = response.content[0]?.text || '{}'

  // Try to parse, strip markdown if needed
  let cleaned = text.trim()
  if (cleaned.startsWith('```json')) cleaned = cleaned.slice(7)
  if (cleaned.startsWith('```')) cleaned = cleaned.slice(3)
  if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3)
  cleaned = cleaned.trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    // Extract JSON object from text
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) {
      try { return JSON.parse(match[0]) } catch {}
    }
    // Return as raw if all else fails
    return { raw_output: text, note: 'Could not parse as JSON' }
  }
}
