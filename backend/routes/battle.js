import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { supabase } from '../supabase/client.js'

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('battle_arena')
      .select('*, project_a:projects!project_a_id(idea_title, score, industry, users(full_name)), project_b:projects!project_b_id(idea_title, score, industry, users(full_name))')
      .order('created_at', { ascending: false })
      .limit(10)
    if (error) return res.status(500).json({ error: error.message })
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { project_a_id, project_b_id } = req.body
    if (!project_a_id || !project_b_id) return res.status(400).json({ error: 'Both project IDs required' })

    const ends_at = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    const { data, error } = await supabase.from('battle_arena').insert({
      project_a_id, project_b_id,
      votes_a: 0, votes_b: 0,
      ends_at,
      created_at: new Date().toISOString()
    }).select().single()
    if (error) return res.status(400).json({ error: error.message })
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/:id/vote', authMiddleware, async (req, res) => {
  try {
    const { side } = req.body
    if (!['a', 'b'].includes(side)) return res.status(400).json({ error: 'side must be a or b' })

    const col = side === 'a' ? 'votes_a' : 'votes_b'
    const { data: battle, error: fetchErr } = await supabase
      .from('battle_arena').select(col).eq('id', req.params.id).single()
    if (fetchErr) return res.status(404).json({ error: 'Battle not found' })

    await supabase.from('battle_arena')
      .update({ [col]: (battle[col] || 0) + 1 })
      .eq('id', req.params.id)

    res.json({ voted: side, message: 'Vote recorded!' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
