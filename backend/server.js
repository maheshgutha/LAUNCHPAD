import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import dotenv from 'dotenv'

// Load .env FIRST before any other imports
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
dotenv.config({ path: join(__dirname, '.env') })

import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/auth.js'
import launchRoutes from './routes/launch.js'
import projectRoutes from './routes/projects.js'
import userRoutes from './routes/users.js'
import battleRoutes from './routes/battle.js'
import feedRoutes from './routes/feed.js'
import messageRoutes from './routes/messages.js'
import cofounderRoutes from './routes/cofounder.js'

const app = express()

const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173'

app.use(cors({
  origin: [allowedOrigin, 'http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  exposedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json({ limit: '10mb' }))
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false }))

app.use('/api/auth', authRoutes)
app.use('/api/launch', launchRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/users', userRoutes)
app.use('/api/battle', battleRoutes)
app.use('/api/feed', feedRoutes)
app.use('/api/messages', messageRoutes)
app.use('/api/cofounder', cofounderRoutes)

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

app.use((err, req, res, next) => {
  console.error('Error:', err.message)
  res.status(500).json({ error: err.message || 'Internal server error' })
})

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`✅ LaunchMind AI backend running on port ${PORT}`)
  console.log(`   Supabase: ${process.env.SUPABASE_URL ? '✅ Connected' : '⚠️  No URL set'}`)
  console.log(`   Anthropic: ${process.env.ANTHROPIC_API_KEY ? '✅ Key loaded' : '⚠️  No key set'}`)
})
