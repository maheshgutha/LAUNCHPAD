import express from 'express'
import { supabase } from '../supabase/client.js'

const router = express.Router()

// Register new user
router.post('/register', async (req, res) => {
  try {
    const { email, password, full_name, role, company_name } = req.body
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name, role: role || 'founder', company_name }
    })
    if (error) return res.status(400).json({ error: error.message })

    // Create user profile
    await supabase.from('users').upsert({
      id: data.user.id,
      email,
      full_name: full_name || '',
      role: role || 'founder',
      company_name: company_name || '',
      created_at: new Date().toISOString()
    })

    res.json({ message: 'User created successfully', user: data.user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' })

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return res.status(400).json({ error: error.message })

    res.json({ session: data.session, user: data.user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Logout
router.post('/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (token) await supabase.auth.admin.signOut(token)
    res.json({ message: 'Logged out' })
  } catch (err) {
    res.json({ message: 'Logged out' })
  }
})

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return res.status(401).json({ error: 'No token' })
    const { data: { user }, error } = await supabase.auth.getUser(token)
    if (error || !user) return res.status(401).json({ error: 'Invalid token' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
