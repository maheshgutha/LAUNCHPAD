// DebateRoom.jsx
import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { PageWrapper, Card, Button } from '../components/UI'
import { DEMO_PROJECT } from '../data/demoData'
import toast from 'react-hot-toast'

const DEBATE_PAIRS = [
  { a: 'Finance Agent', b: 'Marketing Agent', topic: 'Budget split between product development and marketing launch' },
  { a: 'Engineering Agent', b: 'Product Manager Agent', topic: 'MVP scope: minimal vs full feature set for initial launch' },
  { a: 'Risk Assessment Agent', b: 'Customer Acquisition Agent', topic: 'Conservative vs aggressive user growth strategy' },
  { a: 'Legal Agent', b: 'Expansion Agent', topic: 'Ensure full compliance before scaling vs move fast and fix later' },
]

const AGENT_COLORS = {
  'Finance Agent': '#10b981', 'Marketing Agent': '#ec4899',
  'Engineering Agent': '#0891b2', 'Product Manager Agent': '#6366f1',
  'Risk Assessment Agent': '#dc2626', 'Customer Acquisition Agent': '#f97316',
  'Legal Agent': '#64748b', 'Expansion Agent': '#7c3aed', 'Mediator': '#059669',
}

export function DebateRoom() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [selected, setSelected] = useState(DEBATE_PAIRS[0])
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (id === 'demo-001') { setProject(DEMO_PROJECT); return }
    supabase.from('projects').select('idea_title, idea_description, industry').eq('id', id).single()
      .then(({ data }) => setProject(data || DEMO_PROJECT))
  }, [id])

  const startDebate = async () => {
    setLoading(true); setMessages([])
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')
      const res = await fetch('/api/launch/debate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({ projectId: id, agentA: selected.a, agentB: selected.b, topic: selected.topic, context: project })
      })
      const data = await res.json()
      if (data.messages) setMessages(data.messages)
      else throw new Error(data.error || 'Failed')
    } catch (err) { toast.error(err.message) }
    setLoading(false)
  }

  return (
    <PageWrapper>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: 6 }}>⚔️ Agent Debate Room</h1>
          <p style={{ color: 'var(--muted)' }}>Watch two AI agents argue opposing positions to find the best strategy for <strong>{project?.idea_title}</strong>.</p>
        </div>

        <Card style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 12 }}>Select debate topic</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
            {DEBATE_PAIRS.map((pair, i) => (
              <button key={i} onClick={() => setSelected(pair)} style={{
                padding: '12px 16px', borderRadius: 10, textAlign: 'left', cursor: 'pointer',
                background: selected === pair ? 'var(--accent-light)' : 'var(--bg3)',
                border: `2px solid ${selected === pair ? 'var(--accent)' : 'var(--border)'}`,
                fontFamily: 'var(--font-body)', transition: 'all 0.15s'
              }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: AGENT_COLORS[pair.a] }}>{pair.a}</span>
                  <span style={{ color: 'var(--muted)', fontSize: 12 }}>⚔️ vs</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: AGENT_COLORS[pair.b] }}>{pair.b}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>{pair.topic}</div>
              </button>
            ))}
          </div>
          <Button onClick={startDebate} loading={loading} style={{ width: '100%', justifyContent: 'center', padding: '12px 20px' }}>
            {loading ? 'Agents are debating...' : '⚔️ Start Debate'}
          </Button>
        </Card>

        {messages.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--muted)' }}>Topic: {selected.topic}</div>
            {messages.map((msg, i) => {
              const color = AGENT_COLORS[msg.from] || '#64748b'
              const isRight = msg.from === selected.b
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: isRight ? 'flex-end' : 'flex-start', animation: 'fadeIn 0.4s ease' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color, marginBottom: 4, paddingInline: 4 }}>
                    {msg.from} {msg.round ? `· Round ${msg.round}` : ''}
                  </div>
                  <div style={{
                    maxWidth: '85%', padding: '12px 16px', borderRadius: msg.isResolution ? 12 : isRight ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                    background: msg.isResolution ? 'var(--success-light)' : `${color}10`,
                    border: `1.5px solid ${msg.isResolution ? 'var(--success)' : color + '40'}`,
                    fontSize: 14, lineHeight: 1.6, color: 'var(--text)'
                  }}>
                    {msg.isResolution && <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--success)', marginBottom: 6 }}>⚖️ MEDIATOR RESOLUTION</div>}
                    {msg.message}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </PageWrapper>
  )
}

export default DebateRoom
