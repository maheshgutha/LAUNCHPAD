import Anthropic from '@anthropic-ai/sdk'
import { supabase } from '../supabase/client.js'

let _client = null
function getClient() {
  if (!_client) _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return _client
}

async function getAgentMessage(client, agentRole, prompt, systemCtx) {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 400,
    system: `You are the ${agentRole}. Respond in 2-3 concise sentences. Be direct and specific with data/numbers when possible. Context: ${systemCtx}`,
    messages: [{ role: 'user', content: prompt }]
  })
  return response.content[0]?.text || ''
}

export async function runDebate({ projectId, agentA, agentB, topic, context }) {
  const client = getClient()
  const messages = []
  const ctx = JSON.stringify(context || {}).slice(0, 500)

  const save = async (from, to, message, round) => {
    messages.push({ from, message, round, time: new Date().toISOString() })
    if (projectId && projectId !== 'demo-001') {
      await supabase.from('conversations').insert({
        project_id: projectId,
        from_agent: from,
        to_agent: to,
        message,
        type: 'debate',
        round,
        created_at: new Date().toISOString()
      }).catch(() => {})
    }
  }

  // Round 1: Opening positions
  const openA = await getAgentMessage(client, agentA,
    `State your position on this topic: "${topic}". What do you recommend and why?`, ctx)
  await save(agentA, agentB, openA, 1)

  const openB = await getAgentMessage(client, agentB,
    `The ${agentA} just argued: "${openA}". State your counter-position on: "${topic}"`, ctx)
  await save(agentB, agentA, openB, 1)

  // Round 2: Rebuttals
  const rebutA = await getAgentMessage(client, agentA,
    `The ${agentB} countered: "${openB}". Defend your position or acknowledge valid points and propose a compromise.`, ctx)
  await save(agentA, agentB, rebutA, 2)

  const rebutB = await getAgentMessage(client, agentB,
    `The ${agentA} responded: "${rebutA}". Give your final rebuttal.`, ctx)
  await save(agentB, agentA, rebutB, 2)

  // Mediator resolution
  const resMsg = await getAgentMessage(client, 'Neutral Mediator',
    `Two agents debated: "${topic}".
${agentA}: "${openA}" ... "${rebutA}"
${agentB}: "${openB}" ... "${rebutB}"
Summarize the best combined strategy in 3 sentences.`, ctx)

  messages.push({ from: 'Mediator', message: resMsg, round: 3, isResolution: true })
  if (projectId && projectId !== 'demo-001') {
    await supabase.from('conversations').insert({
      project_id: projectId,
      from_agent: 'mediator',
      to_agent: 'all',
      message: resMsg,
      type: 'resolution',
      round: 3,
      created_at: new Date().toISOString()
    }).catch(() => {})
  }

  return messages
}
