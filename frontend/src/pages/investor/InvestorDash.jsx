import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { PageWrapper, Card, Badge, Button, Spinner, EmptyState, StatCard } from '../../components/UI'
import { DEMO_FEED } from '../../data/demoData'
import toast from 'react-hot-toast'

export function InvestorDash() {
  const { user } = useAuth()
  const [saved, setSaved] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    supabase.from('saved_startups')
      .select('*, projects(id, idea_title, score, industry, status, users(full_name, company_name))')
      .eq('investor_id', user.id)
      .then(({ data }) => { setSaved(data || []); setLoading(false) })
  }, [user])

  return (
    <PageWrapper>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: 6 }}>Investor Dashboard</h1>
        <p style={{ color: 'var(--muted)' }}>Discover AI-analyzed startups and connect with founders.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 28 }}>
        <StatCard label="Saved Startups" value={saved.length} icon="🔖" />
        <StatCard label="Ideas in Feed" value={41} icon="💡" color="var(--success)" />
        <StatCard label="Active Battles" value={18} icon="⚔️" color="var(--warning)" />
        <StatCard label="Avg Score" value="74%" icon="📊" color="var(--info)" />
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 28, flexWrap: 'wrap' }}>
        <Link to="/investor/browse"><Button>🔍 Browse Startups</Button></Link>
        <Link to="/feed"><Button variant="secondary">📡 Idea Feed</Button></Link>
        <Link to="/battle"><Button variant="secondary">⚔️ Battle Arena</Button></Link>
      </div>

      {/* Top Ideas Preview */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: '1.2rem' }}>Top Analyzed Startups</h2>
          <Link to="/investor/browse" style={{ fontSize: 14, color: 'var(--accent)' }}>Browse all →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
          {DEMO_FEED.slice(0, 3).map(item => (
            <Card key={item.id} hover>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <Badge color="accent">{item.industry}</Badge>
                {item.score > 0 && <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: 14 }}>{item.score}%</span>}
              </div>
              <h3 style={{ fontSize: 14, marginBottom: 6 }}>{item.title}</h3>
              <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10, lineHeight: 1.5 }}>
                {item.desc.slice(0, 100)}...
              </p>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>By {item.founder} · {item.company}</div>
            </Card>
          ))}
        </div>
      </div>

      {/* Saved Startups */}
      {saved.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 16 }}>🔖 Saved Startups</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
            {saved.map(s => (
              <Card key={s.id} hover>
                <h3 style={{ fontSize: 14, marginBottom: 4 }}>{s.projects?.idea_title}</h3>
                <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
                  {s.projects?.industry} · {s.projects?.users?.full_name}
                </div>
                {s.projects?.score > 0 && <Badge color="success">{s.projects.score}% score</Badge>}
              </Card>
            ))}
          </div>
        </div>
      )}

      {saved.length === 0 && !loading && (
        <EmptyState icon="🔖" title="No saved startups yet" desc="Browse startups and save the ones that interest you."
          action={<Link to="/investor/browse"><Button>Browse Startups</Button></Link>} />
      )}
    </PageWrapper>
  )
}

export function Browse() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [savedIds, setSavedIds] = useState([])

  const industries = ['all', 'Technology', 'Food & Beverage', 'Healthcare', 'Education', 'Fintech', 'E-commerce', 'AgriTech']

  useEffect(() => {
    supabase.from('projects').select('*, users(full_name, company_name)')
      .eq('is_public', true).eq('status', 'completed').order('score', { ascending: false })
      .then(({ data }) => {
        const real = (data || []).filter(p => filter === 'all' || p.industry === filter)
        const demo = DEMO_FEED.filter(d => filter === 'all' || d.industry === filter).map(d => ({
          id: d.id, idea_title: d.title, idea_description: d.desc, industry: d.industry, score: d.score,
          users: { full_name: d.founder, company_name: d.company }
        }))
        setProjects([...real, ...demo])
        setLoading(false)
      })
  }, [filter])

  const save = async (projectId) => {
    if (!user) return toast.error('Login to save startups')
    if (savedIds.includes(projectId)) return toast('Already saved!', { icon: '✅' })
    setSavedIds(prev => [...prev, projectId])
    toast.success('Startup saved!')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        await fetch(`/api/projects/${projectId}/save`, { method: 'POST', headers: { 'Authorization': `Bearer ${session.access_token}` } })
      }
    } catch {}
  }

  const filtered = filter === 'all' ? projects : projects.filter(p => p.industry === filter)

  return (
    <PageWrapper>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: 6 }}>Browse Startups</h1>
        <p style={{ color: 'var(--muted)' }}>AI-analyzed startup ideas from founders worldwide.</p>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {industries.map(i => (
          <button key={i} onClick={() => setFilter(i)} style={{
            padding: '7px 16px', borderRadius: 20, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)',
            background: filter === i ? 'var(--accent)' : '#fff',
            color: filter === i ? '#fff' : 'var(--muted)',
            border: `1.5px solid ${filter === i ? 'var(--accent)' : 'var(--border)'}`,
            fontWeight: filter === i ? 600 : 400
          }}>{i}</button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
          {filtered.map(p => (
            <Card key={p.id} hover>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <Badge color="accent">{p.industry}</Badge>
                {p.score > 0 && (
                  <span style={{ fontWeight: 700, fontSize: 14, color: p.score > 70 ? 'var(--success)' : p.score > 40 ? 'var(--warning)' : 'var(--danger)' }}>
                    {p.score}%
                  </span>
                )}
              </div>
              <h3 style={{ fontSize: 15, marginBottom: 6 }}>{p.idea_title}</h3>
              <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 10, lineHeight: 1.5 }}>
                {(p.idea_description || '').slice(0, 110)}...
              </p>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>
                By {p.users?.full_name} {p.users?.company_name ? `· ${p.users.company_name}` : ''}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Link to={`/projects/${p.id}`} style={{ flex: 1 }}>
                  <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center', padding: '8px', fontSize: 13 }}>View Full Plan</button>
                </Link>
                <button onClick={() => save(p.id)} style={{
                  padding: '8px 12px', borderRadius: 8, border: `1.5px solid ${savedIds.includes(p.id) ? 'var(--success)' : 'var(--border)'}`,
                  background: savedIds.includes(p.id) ? 'var(--success-light)' : '#fff',
                  color: savedIds.includes(p.id) ? 'var(--success)' : 'var(--muted)', cursor: 'pointer', fontSize: 16
                }}>
                  {savedIds.includes(p.id) ? '✅' : '🔖'}
                </button>
              </div>
            </Card>
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 48, color: 'var(--muted)' }}>
              No startups found in this category yet.
            </div>
          )}
        </div>
      )}
    </PageWrapper>
  )
}

export default InvestorDash
