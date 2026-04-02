import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { runOrchestrator } from '../orchestrator/agentOrchestrator.js'
import { runDebate } from '../orchestrator/debateEngine.js'
import { runStressTest } from '../orchestrator/stressTestEngine.js'
import { runWhatIf } from '../orchestrator/whatIfEngine.js'
import { supabase } from '../supabase/client.js'

const router = express.Router()

// SSE - Live streaming launch
router.post('/start', authMiddleware, async (req, res) => {
  const { title, description, industry, target_market, budget_range, projectId } = req.body

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.flushHeaders()

  const send = (data) => {
    try { res.write(`data: ${JSON.stringify(data)}\n\n`) } catch {}
  }

  let pid = projectId

  // Create project if no id provided
  if (!pid) {
    const { data: project, error } = await supabase.from('projects').insert({
      user_id: req.user.id,
      idea_title: title || 'Untitled',
      idea_description: description || '',
      industry: industry || 'Technology',
      target_market: target_market || '',
      budget_range: budget_range || '',
      status: 'running',
      created_at: new Date().toISOString()
    }).select().single()

    if (error) {
      send({ type: 'error', message: error.message })
      return res.end()
    }
    pid = project.id
  } else {
    // Mark existing project as running
    await supabase.from('projects').update({ status: 'running' }).eq('id', pid)
  }

  send({ type: 'project_created', projectId: pid })

  const context = { title, description, industry, target_market, budget_range }

  try {
    await runOrchestrator({
      projectId: pid,
      context,
      onProgress: (event) => send(event)
    })
    send({ type: 'complete', projectId: pid })
  } catch (err) {
    console.error('Orchestrator error:', err)
    send({ type: 'error', message: err.message })
  }

  res.end()
})

// Agent debate
router.post('/debate', authMiddleware, async (req, res) => {
  try {
    const { projectId, agentA, agentB, topic, context } = req.body
    if (!agentA || !agentB || !topic) {
      return res.status(400).json({ error: 'agentA, agentB, and topic are required' })
    }
    const messages = await runDebate({ projectId, agentA, agentB, topic, context: context || {} })
    res.json({ messages })
  } catch (err) {
    console.error('Debate error:', err)
    res.status(500).json({ error: err.message })
  }
})

// Stress test
router.post('/stress-test', authMiddleware, async (req, res) => {
  try {
    const { context, agentOutputs } = req.body
    if (!context) return res.status(400).json({ error: 'context is required' })
    const result = await runStressTest({ context, agentOutputs: agentOutputs || {} })
    res.json(result)
  } catch (err) {
    console.error('Stress test error:', err)
    res.status(500).json({ error: err.message })
  }
})

// What-if simulator
router.post('/what-if', authMiddleware, async (req, res) => {
  try {
    const { context, agentOutputs, changes } = req.body
    if (!context) return res.status(400).json({ error: 'context is required' })
    const result = await runWhatIf({ context, agentOutputs: agentOutputs || {}, changes: changes || {} })
    res.json(result)
  } catch (err) {
    console.error('What-if error:', err)
    res.status(500).json({ error: err.message })
  }
})

export default router
