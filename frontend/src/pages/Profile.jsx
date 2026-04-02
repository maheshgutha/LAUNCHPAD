import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { PageWrapper, Card, Button, Badge } from '../components/UI'
import toast from 'react-hot-toast'

const BADGES_DEF = [
  { type: 'first_launch', label: 'First Launch', icon: '🚀', desc: 'Launched your first idea' },
  { type: 'stress_tester', label: 'Stress Tester', icon: '💀', desc: 'Survived a stress test' },
  { type: 'debater', label: 'Debater', icon: '⚔️', desc: 'Started a debate room' },
  { type: 'public_founder', label: 'Public Founder', icon: '🌍', desc: 'Made a project public' },
  { type: 'co_founder', label: 'Co-Founder', icon: '🧠', desc: 'Chatted with AI Co-Founder' },
  { type: 'battle_champ', label: 'Battle Champ', icon: '🏆', desc: 'Won a battle arena vote' },
]

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({ full_name: '', bio: '', linkedin_url: '', company_name: '' })
  const [projects, setProjects] = useState([])
  const [userBadges, setUserBadges] = useState([])
  const [saving, setSaving] = useState(false)
  const [stats, setStats] = useState({ total: 0, completed: 0, avgScore: 0 })

  useEffect(() => {
    if (!user) return
    supabase.from('users').select('*').eq('id', user.id).single()
      .then(({ data }) => { if (data) setForm({ full_name: data.full_name || '', bio: data.bio || '', linkedin_url: data.linkedin_url || '', company_name: data.company_name || '' }) })
    supabase.from('projects').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => {
        const p = data || []
        setProjects(p)
        const completed = p.filter(x => x.status === 'completed')
        setStats({ total: p.length, completed: completed.length, avgScore: completed.length ? Math.round(completed.reduce((a, x) => a + (x.score || 0), 0) / completed.length) : 0 })
        const earned = []
        if (p.length > 0) earned.push('first_launch')
        if (p.some(x => x.is_public)) earned.push('public_founder')
        setUserBadges(earned)
      })
  }, [user])

  const save = async () => {
    setSaving(true)
    const { error } = await supabase.from('users').update(form).eq('id', user.id)
    setSaving(false)
    if (error) toast.error(error.message)
    else toast.success('Profile updated!')
  }

  const initials = (form.full_name || user?.email || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  const STATUS_COLOR = { pending: 'gray', running: 'teal', completed: 'success', failed: 'danger' }

  return (
    <PageWrapper>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: 28 }}>My Profile</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          {/* Edit Form */}
          <Card>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 22 }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#fff', fontFamily: 'var(--font-head)' }}>
                {initials}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{form.full_name || 'Your Name'}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{user?.user_metadata?.role || 'founder'} · {user?.email}</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[['full_name', 'Full Name', 'Ravi Kumar'], ['company_name', 'Company / Startup', 'My Startup'], ['linkedin_url', 'LinkedIn URL', 'https://linkedin.com/in/...']].map(([k, l, p]) => (
                <div key={k}>
                  <label style={{ fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 6, fontWeight: 500 }}>{l}</label>
                  <input placeholder={p} value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 12, color: 'var(--text2)', display: 'block', marginBottom: 6, fontWeight: 500 }}>Bio</label>
                <textarea rows={3} placeholder="Tell your founder story..." value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} />
              </div>
              <Button onClick={save} loading={saving} style={{ justifyContent: 'center' }}>Save Changes</Button>
            </div>
          </Card>

          {/* Stats + Badges */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <Card>
              <h3 style={{ marginBottom: 14, fontSize: 15 }}>📊 Stats</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[['Projects', stats.total, 'var(--accent)'], ['Completed', stats.completed, 'var(--success)'], ['Avg Score', stats.avgScore ? `${stats.avgScore}%` : '—', 'var(--info)'], ['Public', projects.filter(p => p.is_public).length, 'var(--warning)']].map(([l, v, c]) => (
                  <div key={l} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '12px', textAlign: 'center' }}>
                    <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-head)', color: c }}>{v}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{l}</div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h3 style={{ marginBottom: 14, fontSize: 15 }}>🏆 Badges</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {BADGES_DEF.map(b => {
                  const earned = userBadges.includes(b.type)
                  return (
                    <div key={b.type} style={{ padding: 12, borderRadius: 10, textAlign: 'center', background: earned ? 'var(--accent-light)' : 'var(--bg3)', border: `1.5px solid ${earned ? 'var(--accent)' : 'var(--border)'}`, opacity: earned ? 1 : 0.45 }}>
                      <div style={{ fontSize: 24, marginBottom: 4 }}>{b.icon}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: earned ? 'var(--accent)' : 'var(--muted)' }}>{b.label}</div>
                      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{b.desc}</div>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>
        </div>

        {/* Project History */}
        <Card>
          <h3 style={{ marginBottom: 16, fontSize: 15 }}>📁 Project History</h3>
          {projects.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>No projects yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {projects.map((p, i) => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < projects.length - 1 ? '1px solid var(--border)' : 'none' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{p.idea_title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{p.industry} · {new Date(p.created_at).toLocaleDateString()}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {p.score > 0 && <span style={{ color: 'var(--success)', fontWeight: 700, fontSize: 14 }}>{p.score}%</span>}
                    <Badge color={STATUS_COLOR[p.status] || 'gray'}>{p.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PageWrapper>
  )
}
