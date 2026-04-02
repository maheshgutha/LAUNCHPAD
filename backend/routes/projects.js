import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { supabase } from '../supabase/client.js'

const router = express.Router()

// Create new project
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { idea_title, idea_description, industry, target_market, budget_range } = req.body
    if (!idea_title) return res.status(400).json({ error: 'idea_title is required' })

    const { data, error } = await supabase.from('projects').insert({
      user_id: req.user.id,
      idea_title,
      idea_description: idea_description || '',
      industry: industry || 'Technology',
      target_market: target_market || '',
      budget_range: budget_range || '',
      status: 'running',
      created_at: new Date().toISOString()
    }).select().single()

    if (error) return res.status(400).json({ error: error.message })
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get all projects for current user
router.get('/', authMiddleware, async (req, res) => {
  try {
    let query = supabase.from('projects').select('*, agent_outputs(agent_name, phase)')
    if (req.user.role !== 'admin') {
      query = query.eq('user_id', req.user.id)
    }
    const { data, error } = await query.order('created_at', { ascending: false })
    if (error) return res.status(500).json({ error: error.message })
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get public projects
router.get('/public', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*, users(full_name, avatar_url, company_name)')
      .eq('is_public', true)
      .eq('status', 'completed')
      .order('score', { ascending: false })
      .limit(20)
    if (error) return res.status(500).json({ error: error.message })
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Get single project
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*, agent_outputs(*), conversations(*)')
      .eq('id', req.params.id)
      .single()
    if (error) return res.status(404).json({ error: 'Project not found' })
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Update project
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const updates = {}
    if (typeof req.body.is_public === 'boolean') updates.is_public = req.body.is_public
    if (req.body.status) updates.status = req.body.status

    const { data, error } = await supabase.from('projects')
      .update(updates)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single()
    if (error) return res.status(400).json({ error: error.message })
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Delete project
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await supabase.from('projects').delete().eq('id', req.params.id).eq('user_id', req.user.id)
    res.json({ message: 'Deleted successfully' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Save project (investor)
router.post('/:id/save', authMiddleware, async (req, res) => {
  try {
    const { error } = await supabase.from('saved_startups').upsert({
      investor_id: req.user.id,
      project_id: req.params.id,
      created_at: new Date().toISOString()
    })
    if (error) return res.status(400).json({ error: error.message })
    res.json({ saved: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
