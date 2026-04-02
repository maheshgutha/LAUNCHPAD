import express from 'express'
import Anthropic from '@anthropic-ai/sdk'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { supabase } from '../supabase/client.js'

const router = express.Router()

let _client = null
function getClient() {
  if (!_client) _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  return _client
}

router.post('/chat', authMiddleware, async (req, res) => {
  try {
    const { message, projectId } = req.body
    if (!message) return res.status(400).json({ error: 'message required' })

    // Get memory
    const { data: memoryData } = await supabase
      .from('cofounder_memory')
      .select('memory_json')
      .eq('user_id', req.user.id)
      .single()

    // Get project context if provided
    let projectContext = null
    if (projectId && projectId !== 'null' && projectId !== 'undefined') {
      const { data } = await supabase
        .from('projects')
        .select('idea_title, idea_description, industry, score')
        .eq('id', projectId)
        .single()
      projectContext = data
    }

    const memory = memoryData?.memory_json || {}

    const systemPrompt = `You are ${req.user.full_name || 'the founder'}'s AI Co-Founder. You are a brilliant, experienced startup advisor with strong opinions.
You are direct, specific, and always push for clarity and action. You think like a VC but care like a co-founder.
You remember everything about this founder and their journey.

Founder info:
- Name: ${req.user.full_name || req.user.email}
- Company: ${req.user.company_name || 'Not specified'}
- Previous interactions: ${memory.interaction_count || 0}

${projectContext ? `Current project context:
- Idea: ${projectContext.idea_title}
- Description: ${projectContext.idea_description}
- Industry: ${projectContext.industry}
- AI Score: ${projectContext.score}%` : ''}

${memory.last_message ? `Last conversation: "${memory.last_message}"` : ''}

Be concise, actionable, and direct. Max 3 paragraphs unless asked for more.`

    const client = getClient()
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 800,
      system: systemPrompt,
      messages: [{ role: 'user', content: message }]
    })

    const reply = response.content[0]?.text || 'I could not generate a response.'

    // Update memory
    const newMemory = {
      ...memory,
      last_message: message.slice(0, 200),
      last_reply: reply.slice(0, 200),
      last_interaction: new Date().toISOString(),
      interaction_count: (memory.interaction_count || 0) + 1,
      user_name: req.user.full_name,
      company: req.user.company_name
    }

    await supabase.from('cofounder_memory').upsert({
      user_id: req.user.id,
      project_id: projectId || null,
      memory_json: newMemory,
      updated_at: new Date().toISOString()
    })

    res.json({ reply, memory: newMemory })
  } catch (err) {
    console.error('Cofounder error:', err)
    res.status(500).json({ error: err.message })
  }
})

router.get('/memory', authMiddleware, async (req, res) => {
  try {
    const { data } = await supabase
      .from('cofounder_memory')
      .select('*')
      .eq('user_id', req.user.id)
      .single()
    res.json(data || { memory_json: {} })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
