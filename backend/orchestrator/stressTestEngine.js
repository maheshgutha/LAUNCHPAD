import Anthropic from '@anthropic-ai/sdk'

let _client = null
function getClient() {
  if (!_client) _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return _client
}

export async function runStressTest({ context, agentOutputs }) {
  const client = getClient()

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1800,
    system: `You are a ruthless Devil's Advocate stress-testing startup ideas. 
Your job is to aggressively find every possible way this startup can fail.
Be specific with real-world examples and data.
Respond ONLY with valid JSON — no markdown, no extra text.`,
    messages: [{
      role: 'user',
      content: `Startup idea: ${JSON.stringify(context)}
Analysis data: ${JSON.stringify(agentOutputs).slice(0, 2000)}

Attack this idea ruthlessly. Return JSON:
{
  "fatal_flaws": [{"flaw": "string", "why_fatal": "string", "severity": 1-10}],
  "market_attacks": ["string"],
  "competitive_threats": ["string"],
  "execution_risks": ["string"],
  "financial_holes": ["string"],
  "overall_kill_score": 1-10,
  "survivability": "Low|Medium|High",
  "how_to_survive": ["string"]
}`
    }]
  })

  const text = response.content[0]?.text || '{}'
  let cleaned = text.trim()
  if (cleaned.startsWith('```json')) cleaned = cleaned.slice(7)
  if (cleaned.startsWith('```')) cleaned = cleaned.slice(3)
  if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3)

  try {
    return JSON.parse(cleaned.trim())
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/)
    if (match) {
      try { return JSON.parse(match[0]) } catch {}
    }
    return {
      fatal_flaws: [{ flaw: 'Analysis failed', why_fatal: text.slice(0, 200), severity: 5 }],
      market_attacks: ['Could not complete analysis'],
      competitive_threats: ['Could not complete analysis'],
      execution_risks: ['Could not complete analysis'],
      financial_holes: ['Could not complete analysis'],
      overall_kill_score: 5,
      survivability: 'Medium',
      how_to_survive: ['Try again with more detail in your idea description']
    }
  }
}
