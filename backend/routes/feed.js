import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { supabase } from '../supabase/client.js'

const router = express.Router()

router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('idea_feed')
      .select('*, projects(idea_title, idea_description, score, industry, users(full_name, avatar_url, company_name))')
      .order('created_at', { ascending: false })
      .limit(30)
    if (error) return res.status(500).json({ error: error.message })
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/:id/like', authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('idea_feed').select('likes').eq('id', req.params.id).single()
    if (error) return res.status(404).json({ error: 'Feed item not found' })

    await supabase.from('idea_feed')
      .update({ likes: (data?.likes || 0) + 1 })
      .eq('id', req.params.id)
    res.json({ liked: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/:id/comment', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body
    if (!content) return res.status(400).json({ error: 'content required' })

    const { data, error } = await supabase.from('feed_comments').insert({
      feed_id: req.params.id,
      user_id: req.user.id,
      content,
      created_at: new Date().toISOString()
    }).select('*, users(full_name, avatar_url)').single()
    if (error) return res.status(400).json({ error: error.message })
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/:id/comments', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('feed_comments')
      .select('*, users(full_name, avatar_url)')
      .eq('feed_id', req.params.id)
      .order('created_at', { ascending: true })
    if (error) return res.status(500).json({ error: error.message })
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
