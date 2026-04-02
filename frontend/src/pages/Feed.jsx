import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Navbar, Card, Badge, Button } from '../components/UI'
import { DEMO_FEED } from '../data/demoData'
import toast from 'react-hot-toast'

export function Feed() {
  const { user } = useAuth()
  const [feed, setFeed] = useState(DEMO_FEED)
  const [loading, setLoading] = useState(false)
  const [likedIds, setLikedIds] = useState([])

  useEffect(() => {
    supabase.from('idea_feed')
      .select('*, projects(idea_title, idea_description, score, industry, users(full_name, company_name))')
      .order('created_at', { ascending: false }).limit(30)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const real = data.filter(d => d.projects).map(d => ({
            id: d.id, title: d.projects?.idea_title, founder: d.projects?.users?.full_name || 'Anonymous',
            company: d.projects?.users?.company_name || '', industry: d.projects?.industry || '',
            score: d.projects?.score || 0, likes: d.likes || 0, desc: d.projects?.idea_description || ''
          }))
          if (real.length > 0) setFeed([...real, ...DEMO_FEED])
        }
        setLoading(false)
      })
  }, [])

  const like = async (feedId) => {
    if (likedIds.includes(feedId)) return toast('Already liked!', { icon: '👍' })
    setLikedIds(prev => [...prev, feedId])
    setFeed(prev => prev.map(f => f.id === feedId ? { ...f, likes: (f.likes || 0) + 1 } : f))

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        await fetch(`/api/feed/${feedId}/like`, { method: 'POST', headers: { 'Authorization': `Bearer ${session.access_token}` } })
      }
    } catch {}
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: 6 }}>💡 Idea Feed</h1>
          <p style={{ color: 'var(--muted)' }}>Startup ideas from founders analyzed by our 20 AI agents.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {feed.map(item => (
            <Card key={item.id} hover style={{ cursor: 'default' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
                  {(item.founder || 'A')[0].toUpperCase()}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{item.founder}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{item.company}</div>
                </div>
                {item.industry && <Badge color="accent">{item.industry}</Badge>}
              </div>

              <h3 style={{ fontSize: 15, marginBottom: 8 }}>{item.title}</h3>
              <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 14, lineHeight: 1.6 }}>
                {(item.desc || '').slice(0, 160)}{(item.desc || '').length > 160 ? '...' : ''}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {item.score > 0 && (
                  <span style={{ fontSize: 13, color: 'var(--success)', fontWeight: 600, background: 'var(--success-light)', padding: '3px 10px', borderRadius: 20 }}>
                    {item.score}% AI score
                  </span>
                )}
                <button onClick={() => like(item.id)} style={{ background: likedIds.includes(item.id) ? 'var(--danger-light)' : 'none', border: `1px solid ${likedIds.includes(item.id) ? 'var(--danger)' : 'var(--border)'}`, color: likedIds.includes(item.id) ? 'var(--danger)' : 'var(--muted)', borderRadius: 20, padding: '4px 12px', fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  ❤️ {item.likes || 0}
                </button>
                {!user && (
                  <Link to="/register" style={{ fontSize: 12, color: 'var(--accent)', marginLeft: 'auto' }}>
                    Sign up to launch your idea →
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>

        {!user && (
          <div style={{ textAlign: 'center', padding: '40px 24px', marginTop: 16 }}>
            <h3 style={{ marginBottom: 8 }}>Want to launch your idea?</h3>
            <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Get a complete AI analysis with 20 expert agents for free.</p>
            <Link to="/register"><Button>Create free account →</Button></Link>
          </div>
        )}
      </main>
    </div>
  )
}

export default Feed
