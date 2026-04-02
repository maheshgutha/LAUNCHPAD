import { useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { PageWrapper, Card, Button } from '../components/UI'
import toast from 'react-hot-toast'

const STARTERS = [
  "What should I focus on this week for my startup?",
  "What are the biggest risks I'm facing right now?",
  "How should I find my first 100 users?",
  "Is my budget realistic for what I want to build?",
  "What should I know before approaching investors?",
  "What would you do differently with my marketing strategy?",
]

export default function CoFounder() {
  const { user } = useAuth()
  const name = user?.user_metadata?.full_name?.split(' ')[0] || 'Founder'
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hey ${name}! 👋 I'm your AI Co-Founder. I know your projects, remember our history, and I'm available 24/7 to advise you. I'm opinionated, direct, and always in your corner.\n\nWhat's on your mind today?` }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [projects, setProjects] = useState([])
  const [selectedProject, setSelectedProject] = useState('')
  const [interactions, setInteractions] = useState(0)
  const bottomRef = useRef()

  useEffect(() => {
    if (!user) return
    supabase.from('projects').select('id, idea_title').eq('user_id', user.id).limit(10)
      .then(({ data }) => setProjects(data || []))
  }, [user])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: msg }])
    setLoading(true)

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')
      const res = await fetch('/api/cofounder/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({ message: msg, projectId: selectedProject || null })
      })
      const data = await res.json()
      if (data.reply) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
        setInteractions(prev => prev + 1)
      } else throw new Error(data.error || 'No response')
    } catch (err) {
      toast.error(err.message)
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting right now. Give me a moment and try again." }])
    }
    setLoading(false)
  }

  return (
    <PageWrapper maxWidth={1060}>
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20, height: 'calc(100vh - 130px)' }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, overflowY: 'auto' }}>
          <Card style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🧠</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>AI Co-Founder</div>
                <div style={{ fontSize: 12, color: 'var(--success)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)', display: 'inline-block' }} />
                  Always available
                </div>
              </div>
            </div>
            {interactions > 0 && (
              <div style={{ background: 'var(--accent-light)', borderRadius: 8, padding: '8px 12px', fontSize: 12, color: 'var(--accent)' }}>
                {interactions} conversations today
              </div>
            )}
          </Card>

          <Card style={{ padding: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 10 }}>Context project</div>
            <select value={selectedProject} onChange={e => setSelectedProject(e.target.value)} style={{ fontSize: 13 }}>
              <option value="">No project selected</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.idea_title}</option>)}
            </select>
          </Card>

          <Card style={{ padding: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 10 }}>Quick questions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {STARTERS.map((s, i) => (
                <button key={i} onClick={() => send(s)} style={{
                  padding: '8px 10px', borderRadius: 8, fontSize: 12, textAlign: 'left',
                  background: 'var(--bg3)', border: '1.5px solid var(--border)', color: 'var(--muted)',
                  cursor: 'pointer', fontFamily: 'var(--font-body)', lineHeight: 1.4, transition: 'all 0.15s'
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--text)'; e.currentTarget.style.background = 'var(--accent-light)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--muted)'; e.currentTarget.style.background = 'var(--bg3)' }}>
                  {s}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Chat */}
        <div style={{ display: 'flex', flexDirection: 'column', background: '#fff', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          {/* Header */}
          <div style={{ padding: '14px 20px', borderBottom: '1.5px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg3)' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🧠</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 14 }}>AI Co-Founder</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{selectedProject ? projects.find(p => p.id === selectedProject)?.idea_title || 'Advising on selected project' : 'General startup advice mode'}</div>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', animation: 'fadeIn 0.3s ease' }}>
                {m.role === 'assistant' && (
                  <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, marginRight: 8, flexShrink: 0, marginTop: 2 }}>🧠</div>
                )}
                <div style={{
                  maxWidth: '75%', padding: '12px 16px',
                  borderRadius: m.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                  background: m.role === 'user' ? 'var(--accent)' : 'var(--bg3)',
                  border: m.role === 'user' ? 'none' : '1.5px solid var(--border)',
                  fontSize: 14, lineHeight: 1.7,
                  color: m.role === 'user' ? '#fff' : 'var(--text)',
                  whiteSpace: 'pre-wrap'
                }}>
                  {m.content}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13 }}>🧠</div>
                <div style={{ padding: '12px 16px', background: 'var(--bg3)', border: '1.5px solid var(--border)', borderRadius: '4px 16px 16px 16px', display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[0, 1, 2].map(j => <div key={j} style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 1s infinite', animationDelay: `${j * 0.2}s` }} />)}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: '14px 20px', borderTop: '1.5px solid var(--border)', display: 'flex', gap: 10 }}>
            <input
              placeholder="Ask your AI co-founder anything..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
              style={{ flex: 1 }}
            />
            <Button onClick={() => send()} loading={loading} disabled={!input.trim()} style={{ flexShrink: 0 }}>
              Send →
            </Button>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}
