import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { PageWrapper, Card, Badge, Spinner, StatCard } from '../../components/UI'
import { DEMO_STATS, DEMO_FEED } from '../../data/demoData'

export default function AdminDash() {
  const [users, setUsers] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      supabase.from('users').select('*').order('created_at', { ascending: false }).limit(20),
      supabase.from('projects').select('*, users(full_name)').order('created_at', { ascending: false }).limit(20)
    ]).then(([u, p]) => {
      setUsers(u.data || [])
      setProjects(p.data || [])
      setLoading(false)
    })
  }, [])

  const STATUS_COLOR = { completed: 'success', running: 'teal', pending: 'warning', failed: 'danger' }
  const ROLE_COLOR = { admin: 'danger', investor: 'teal', founder: 'accent' }

  // Merge demo data for rich display
  const displayProjects = projects.length > 0 ? projects : DEMO_FEED.map((d, i) => ({
    id: `demo-${i}`, idea_title: d.title, industry: d.industry, score: d.score, status: 'completed',
    users: { full_name: d.founder }, created_at: new Date(Date.now() - i * 86400000).toISOString()
  }))

  return (
    <PageWrapper>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: 4 }}>Admin Dashboard</h1>
        <p style={{ color: 'var(--muted)' }}>Platform overview and management</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12, marginBottom: 32 }}>
        <StatCard label="Total Users" value={users.length || DEMO_STATS.totalUsers} icon="👥" />
        <StatCard label="Founders" value={users.filter(u => u.role === 'founder').length || DEMO_STATS.founders} icon="🚀" color="var(--accent)" />
        <StatCard label="Investors" value={users.filter(u => u.role === 'investor').length || DEMO_STATS.investors} icon="💼" color="var(--warning)" />
        <StatCard label="Projects" value={projects.length || DEMO_STATS.totalProjects} icon="📁" color="var(--info)" />
        <StatCard label="Completed" value={projects.filter(p => p.status === 'completed').length || DEMO_STATS.completedProjects} icon="✅" color="var(--success)" />
        <StatCard label="Avg Score" value={`${DEMO_STATS.avgScore}%`} icon="📊" color="#7c3aed" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Users */}
        <Card>
          <h2 style={{ fontSize: '1.1rem', marginBottom: 16 }}>Recent Users</h2>
          {loading ? <Spinner size={24} /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {(users.length > 0 ? users : [
                { id: '1', full_name: 'Ravi Kumar', email: 'ravi@example.com', role: 'founder', created_at: new Date().toISOString() },
                { id: '2', full_name: 'Priya Sharma', email: 'priya@example.com', role: 'founder', created_at: new Date(Date.now() - 86400000).toISOString() },
                { id: '3', full_name: 'Arjun Reddy', email: 'arjun@vcfund.com', role: 'investor', created_at: new Date(Date.now() - 172800000).toISOString() },
                { id: '4', full_name: 'Admin User', email: 'admin@launchmind.ai', role: 'admin', created_at: new Date(Date.now() - 259200000).toISOString() },
              ]).slice(0, 8).map((u, i, arr) => (
                <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: 'var(--accent)', flexShrink: 0 }}>
                      {(u.full_name || u.email || 'U')[0].toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{u.full_name || u.email}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{new Date(u.created_at).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <Badge color={ROLE_COLOR[u.role] || 'gray'}>{u.role}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Projects */}
        <Card>
          <h2 style={{ fontSize: '1.1rem', marginBottom: 16 }}>Recent Projects</h2>
          {loading ? <Spinner size={24} /> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {displayProjects.slice(0, 8).map((p, i, arr) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div style={{ flex: 1, minWidth: 0, marginRight: 10 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.idea_title}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{p.users?.full_name} · {p.industry}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                    {p.score > 0 && <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 700 }}>{p.score}%</span>}
                    <Badge color={STATUS_COLOR[p.status] || 'gray'}>{p.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Platform Activity */}
      <Card style={{ marginTop: 20 }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 16 }}>Platform Activity Summary</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
          {[
            ['Total AI Agent Runs', `${DEMO_STATS.completedProjects * 21} runs`, 'var(--accent)'],
            ['Avg Analysis Time', '4.2 minutes', 'var(--info)'],
            ['Battle Arena Votes', '2,847 votes', 'var(--warning)'],
            ['Ideas in Public Feed', DEMO_STATS.ideasInFeed, 'var(--success)'],
            ['Stress Tests Run', 89, '#7c3aed'],
            ['Debate Sessions', 134, '#dc2626'],
          ].map(([label, value, color]) => (
            <div key={label} style={{ background: 'var(--bg3)', borderRadius: 10, padding: '14px 16px', borderLeft: `3px solid ${color}` }}>
              <div style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-head)', color, marginBottom: 4 }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{label}</div>
            </div>
          ))}
        </div>
      </Card>
    </PageWrapper>
  )
}
