import Anthropic from '@anthropic-ai/sdk'

let _client = null
function getClient() {
  if (!_client) _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return _client
}

export async function runWhatIf({ context, agentOutputs, changes }) {
  const client = getClient()

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1200,
    system: `You are a strategic business analyst. Analyze how specific changes to a startup plan affect everything.
Be quantitative where possible. Respond ONLY with valid JSON.`,
    messages: [{
      role: 'user',
      content: `Original startup: ${JSON.stringify(context)}
Current plan summary: ${JSON.stringify(agentOutputs).slice(0, 1500)}
Proposed changes: ${JSON.stringify(changes)}

Analyze the full impact of these changes. Return JSON:
{
  "impact_summary": "string (2-3 sentences)",
  "new_success_probability": 0-100,
  "budget_change": {"original": number, "new": number, "difference": number},
  "timeline_change": {"original_weeks": number, "new_weeks": number},
  "new_risks": ["string"],
  "new_opportunities": ["string"],
  "recommendation": "string",
  "affected_areas": ["string"]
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
      impact_summary: 'Could not analyze the scenario. Please try again.',
      new_success_probability: 50,
      budget_change: { original: 0, new: 0, difference: 0 },
      timeline_change: { original_weeks: 12, new_weeks: 12 },
      new_risks: [],
      new_opportunities: [],
      recommendation: 'Analysis failed — please retry.',
      affected_areas: []
    }
  }
}
