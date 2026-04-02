import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { supabase } from '../supabase/client.js'

const router = express.Router()

router.get('/me', authMiddleware, async (req, res) => {
  res.json(req.user)
})

router.patch('/me', authMiddleware, async (req, res) => {
  try {
    const { full_name, bio, linkedin_url, company_name, avatar_url } = req.body
    const { data, error } = await supabase.from('users')
      .update({ full_name, bio, linkedin_url, company_name, avatar_url })
      .eq('id', req.user.id)
      .select()
      .single()
    if (error) return res.status(400).json({ error: error.message })
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase.from('users')
      .select('id, full_name, bio, linkedin_url, company_name, avatar_url, role, created_at')
      .eq('id', req.params.id)
      .single()
    if (error) return res.status(404).json({ error: 'User not found' })
    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
