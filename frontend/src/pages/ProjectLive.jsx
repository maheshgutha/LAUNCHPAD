import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { PageWrapper, Card } from '../components/UI'
import { DEMO_AGENTS } from '../data/demoData'

export default function ProjectLive() {
  const { id } = useParams()
  const nav = useNavigate()
  const location = useLocation()
  const [events, setEvents] = useState([])
  const [completed, setCompleted] = useState([])
  const [currentAgent, setCurrentAgent] = useState('')
  const [currentPhase, setCurrentPhase] = useState('')
  const [done, setDone] = useState(false)
  const [progress, setProgress] = useState(0)
  const bottomRef = useRef()
  const totalAgents = DEMO_AGENTS.length

  useEffect(() => {
    const run = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { nav('/login'); return }

      const formData = location.state?.formData
      if (!formData) { nav(`/projects/${id}`); return }

      try {
        const response = await fetch('/api/launch/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
          body: JSON.stringify({ ...formData, projectId: id })
        })

        if (!response.ok) { nav(`/projects/${id}`); return }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()

        while (true) {
          const { done: streamDone, value } = await reader.read()
          if (streamDone) break
          const text = decoder.decode(value)
          text.split('\n').filter(l => l.startsWith('data: ')).forEach(line => {
            try {
              const event = JSON.parse(line.slice(6))
              if (event.type === 'phase_start') { setCurrentPhase(event.phase); addEvent('phase', event.phase) }
              if (event.type === 'agent_start') { setCurrentAgent(event.agent); addEvent('start', event.agent) }
              if (event.type === 'agent_done') {
                setCompleted(prev => { const n = [...prev, event.agent]; setProgress(Math.round(n.length / totalAgents * 100)); return n })
                setCurrentAgent('')
                addEvent('done', event.agent)
              }
              if (event.type === 'complete') { setDone(true); setProgress(100); setTimeout(() => nav(`/projects/${event.projectId || id}`), 2500) }
            } catch {}
          })
        }
      } catch { nav(`/projects/${id}`) }
    }
    run()
  }, [])

  const addEvent = (type, text) => setEvents(prev => [...prev, { type, text, time: new Date().toLocaleTimeString() }])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [events])

  const phaseColors = { 'Phase 1': '#0ea5e9', 'Phase 2': '#6366f1', 'Phase 3': '#f59e0b', 'Phase 4': '#f97316', 'Phase 5': '#dc2626', 'Phase 6': '#059669' }
  const phColor = Object.entries(phaseColors).find(([k]) => currentPhase.includes(k))?.[1] || '#4f46e5'

  return (
    <PageWrapper>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: 6 }}>{done ? '✅ Analysis Complete!' : '🤖 AI Agents Working...'}</h1>
          <p style={{ color: 'var(--muted)' }}>{done ? 'Redirecting to your full launch plan...' : `${completed.length} of ${totalAgents} agents completed · ${currentPhase}`}</p>
        </div>

        {/* Progress */}
        <Card style={{ marginBottom: 20, padding: '18px 22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>{currentAgent ? `Running: ${currentAgent}` : currentPhase || 'Initializing...'}</span>
            <span style={{ fontWeight: 800, color: done ? 'var(--success)' : 'var(--accent)', fontSize: 18 }}>{progress}%</span>
          </div>
          <div style={{ background: 'var(--bg3)', borderRadius: 8, height: 10, overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 8, width: `${progress}%`, background: done ? 'var(--success)' : 'var(--accent)', transition: 'width 0.6s ease' }} />
          </div>
          {currentAgent && !done && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 13, color: 'var(--accent)' }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 1s infinite', animationDelay: `${i * 0.2}s` }} />
              ))}
              {currentAgent} is analyzing your idea...
            </div>
          )}
        </Card>

        {/* Agent grid */}
        {completed.length > 0 && (
          <Card style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12, fontWeight: 500 }}>Completed Agents ({completed.length}/{totalAgents})</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {DEMO_AGENTS.map(a => {
                const isDone = completed.includes(a.name)
                const isActive = currentAgent === a.name
                return (
                  <div key={a.key} style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 20,
                    background: isActive ? 'var(--accent-light)' : isDone ? 'var(--success-light)' : 'var(--bg3)',
                    border: `1.5px solid ${isActive ? 'var(--accent)' : isDone ? 'var(--success)' : 'var(--border)'}`,
                    fontSize: 12, fontWeight: isDone ? 600 : 400,
                    color: isActive ? 'var(--accent)' : isDone ? 'var(--success)' : 'var(--muted)',
                    transition: 'all 0.3s'
                  }}>
                    <span>{a.icon}</span>
                    <span>{a.name}</span>
                    {isDone && <span>✓</span>}
                    {isActive && <span style={{ animation: 'pulse 0.8s infinite' }}>●</span>}
                  </div>
                )
              })}
            </div>
          </Card>
        )}

        {/* Live log */}
        <Card style={{ maxHeight: 400, overflowY: 'auto' }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)', marginBottom: 14 }}>Live Agent Feed</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {events.map((e, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, fontSize: 13, animation: 'slideIn 0.3s ease' }}>
                <span style={{ color: 'var(--muted2)', fontSize: 11, minWidth: 58, paddingTop: 2 }}>{e.time}</span>
                {e.type === 'phase' && (
                  <div style={{ flex: 1, padding: '6px 12px', borderRadius: 8, background: phColor + '12', border: `1px solid ${phColor}30`, fontWeight: 600, color: phColor }}>
                    📋 {e.text}
                  </div>
                )}
                {e.type === 'start' && <div style={{ flex: 1, color: 'var(--muted)' }}>⚡ Starting <strong style={{ color: 'var(--text)' }}>{e.text}</strong>...</div>}
                {e.type === 'done' && <div style={{ flex: 1 }}>✅ <strong style={{ color: 'var(--success)' }}>{e.text}</strong> completed</div>}
              </div>
            ))}
            {events.length === 0 && (
              <p style={{ color: 'var(--muted)', textAlign: 'center', padding: 20, fontSize: 13 }}>Connecting to AI agents...</p>
            )}
            <div ref={bottomRef} />
          </div>
        </Card>
      </div>
    </PageWrapper>
  )
}
