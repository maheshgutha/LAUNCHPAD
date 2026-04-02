import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { PageWrapper, Card, Badge, Button, StatCard, SectionHeader, EmptyState, PhaseTag } from '../components/UI'
import { DEMO_AGENTS, DEMO_PROJECT, DEMO_STATS } from '../data/demoData'

const STATUS_COLOR = { pending: 'gray', running: 'teal', completed: 'success', failed: 'danger' }

export default function Dashboard() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const name = user?.user_metadata?.full_name?.split(' ')[0] || 'Founder'

  useEffect(() => {
    if (!user) return
    supabase.from('projects').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(6)
      .then(({ data }) => { setProjects(data || []); setLoading(false) })
  }, [user])

  const phases = [...new Set(DEMO_AGENTS.map(a => a.phase))]

  return (
    <PageWrapper>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontSize: '2rem', marginBottom: 4 }}>Hey {name} 👋</h1>
          <p style={{ color: 'var(--muted)' }}>Your AI startup war room is ready. 20 agents standing by.</p>
        </div>
        <Link to="/new-project">
          <Button style={{ padding: '11px 22px' }}>🚀 New Project</Button>
        </Link>
      </div>

      {/* Platform Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12, marginBottom: 32 }}>
        <StatCard label="Total Projects" value={DEMO_STATS.totalProjects} icon="📁" color="var(--accent)" />
        <StatCard label="Completed Plans" value={DEMO_STATS.completedProjects} icon="✅" color="var(--success)" />
        <StatCard label="Avg Success Score" value={`${DEMO_STATS.avgScore}%`} icon="📊" color="var(--info)" />
        <StatCard label="Active Founders" value={DEMO_STATS.founders} icon="👥" color="var(--warning)" />
        <StatCard label="Investors" value={DEMO_STATS.investors} icon="💼" color="#7c3aed" />
        <StatCard label="Battles Held" value={DEMO_STATS.battlesHeld} icon="⚔️" color="#dc2626" />
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 36 }}>
        {[
          { to: '/new-project', icon: '🚀', label: 'Launch New Idea', color: 'var(--accent)' },
          { to: '/cofounder', icon: '🧠', label: 'AI Co-Founder Chat', color: '#7c3aed' },
          { to: '/battle', icon: '⚔️', label: 'Battle Arena', color: '#dc2626' },
          { to: '/feed', icon: '📡', label: 'Idea Feed', color: 'var(--success)' },
        ].map(a => (
          <Link key={a.to} to={a.to}>
            <div style={{ background: '#fff', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12, transition: 'all 0.15s', cursor: 'pointer' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = a.color; e.currentTarget.style.boxShadow = `0 4px 16px ${a.color}25` }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}>
              <span style={{ fontSize: 22 }}>{a.icon}</span>
              <span style={{ fontWeight: 500, fontSize: 14, color: 'var(--text2)' }}>{a.label}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* 20 AGENTS VISIBLE SECTION */}
      <div style={{ marginBottom: 36 }}>
        <SectionHeader title="🤖 Your 20 AI Agent Team" action={
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>Ready to analyze your next idea</span>
        } />
        {phases.map(phase => (
          <div key={phase} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>{phase}</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
              {DEMO_AGENTS.filter(a => a.phase === phase).map(agent => (
                <div key={agent.key} style={{
                  background: '#fff', border: '1.5px solid var(--border)', borderRadius: 10,
                  padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10,
                  transition: 'all 0.15s'
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = agent.color; e.currentTarget.style.background = agent.color + '08' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = '#fff' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: agent.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                    {agent.icon}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{agent.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{agent.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Demo Project Banner */}
      <div style={{ background: 'linear-gradient(135deg, var(--accent-light), #e0f2fe)', border: '1.5px solid var(--accent)', borderRadius: 'var(--radius)', padding: '20px 24px', marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, color: 'var(--accent)' }}>📋 Demo Project Available</div>
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>HomeChef Connect — See a complete AI analysis with all 20 agents and real data</div>
        </div>
        <Link to="/projects/demo-001">
          <Button style={{ whiteSpace: 'nowrap' }}>View Demo →</Button>
        </Link>
      </div>

      {/* Recent Projects */}
      <div>
        <SectionHeader title="Recent Projects" action={
          <Link to="/projects" style={{ fontSize: 14, color: 'var(--accent)' }}>View all →</Link>
        } />
        {loading ? (
          <div style={{ display: 'flex', gap: 12 }}>
            {[1, 2, 3].map(i => <div key={i} style={{ flex: 1, height: 120, background: 'var(--bg3)', borderRadius: 'var(--radius)', animation: 'pulse 1.5s infinite' }} />)}
          </div>
        ) : projects.length === 0 ? (
          <EmptyState icon="🚀" title="No projects yet" desc="Launch your first idea and watch 20 AI agents build your complete plan in minutes."
            action={<Link to="/new-project"><Button>Start your first project</Button></Link>} />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
            {projects.map(p => (
              <Link key={p.id} to={p.status === 'completed' ? `/projects/${p.id}` : `/projects/${p.id}/live`}>
                <Card hover style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <h3 style={{ fontSize: 14, flex: 1, marginRight: 8 }}>{p.idea_title}</h3>
                    <Badge color={STATUS_COLOR[p.status] || 'gray'}>{p.status}</Badge>
                  </div>
                  <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 12, lineHeight: 1.5 }}>
                    {p.idea_description?.slice(0, 90)}...
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, color: 'var(--muted)' }}>{p.industry}</span>
                    {p.score > 0 && <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: 14 }}>{p.score}%</span>}
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  )
}
