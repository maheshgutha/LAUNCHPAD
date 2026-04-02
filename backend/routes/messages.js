import express from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { supabase } from '../supabase/client.js'

const router = express.Router()

router.get('/', authMiddleware, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*, sender:users!sender_id(full_name, avatar_url), receiver:users!receiver_id(full_name, avatar_url)')
      .or(`sender_id.eq.${req.user.id},receiver_id.eq.${req.user.id}`)
      .order('created_at', { ascending: false })
    if (error) return res.status(500).json({ error: error.message })
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { receiver_id, content, project_id } = req.body
    if (!receiver_id || !content) return res.status(400).json({ error: 'receiver_id and content required' })

    const { data, error } = await supabase.from('messages').insert({
      sender_id: req.user.id,
      receiver_id,
      content,
      project_id: project_id || null,
      created_at: new Date().toISOString()
    }).select().single()

    if (error) return res.status(400).json({ error: error.message })

    // Create notification
    await supabase.from('notifications').insert({
      user_id: receiver_id,
      type: 'message',
      message: `New message from ${req.user.full_name || req.user.email}`,
      link: '/messages',
      created_at: new Date().toISOString()
    })

    res.json(data)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.patch('/:id/read', authMiddleware, async (req, res) => {
  try {
    await supabase.from('messages').update({ read: true })
      .eq('id', req.params.id).eq('receiver_id', req.user.id)
    res.json({ updated: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
