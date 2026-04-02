import { supabase } from '../supabase/client.js'

export const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No authorization token provided' })
    }

    const token = authHeader.replace('Bearer ', '').trim()
    if (!token || token === 'null' || token === 'undefined') {
      return res.status(401).json({ error: 'Invalid token' })
    }

    const { data: { user }, error } = await supabase.auth.getUser(token)
    if (error || !user) {
      return res.status(401).json({ error: 'Invalid or expired token' })
    }

    // Get profile from users table (may not exist yet)
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    req.user = {
      ...user,
      id: user.id,
      email: user.email,
      role: profile?.role || user.user_metadata?.role || 'founder',
      full_name: profile?.full_name || user.user_metadata?.full_name || '',
      ...(profile || {})
    }
    next()
  } catch (err) {
    console.error('Auth middleware error:', err.message)
    res.status(401).json({ error: 'Authentication failed' })
  }
}

export const roleMiddleware = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ error: `Access denied. Required role: ${roles.join(' or ')}` })
  }
  next()
}
