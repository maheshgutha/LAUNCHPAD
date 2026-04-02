import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { PageWrapper, Card, Badge, Button, Spinner, EmptyState } from '../components/UI'
import toast from 'react-hot-toast'

const STATUS_COLOR = { pending: 'gray', running: 'teal', completed: 'success', failed: 'danger' }

export default function MyProjects() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    supabase.from('projects').select('*').eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => { setProjects(data || []); setLoading(false) })
  }, [user])

  const togglePublic = async (id, current) => {
    await supabase.from('projects').update({ is_public: !current }).eq('id', id)
    setProjects(prev => prev.map(p => p.id === id ? { ...p, is_public: !current } : p))
    toast.success(current ? 'Project made private' : 'Project published to feed!')
  }

  const deleteProject = async (id) => {
    if (!window.confirm('Delete this project?')) return
    await supabase.from('projects').delete().eq('id', id)
    setProjects(prev => prev.filter(p => p.id !== id))
    toast.success('Project deleted')
  }

  return (
    <PageWrapper>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: 4 }}>My Projects</h1>
          <p style={{ color: 'var(--muted)' }}>{projects.length} project{projects.length !== 1 ? 's' : ''} total</p>
        </div>
        <Link to="/new-project"><Button>🚀 New Project</Button></Link>
      </div>

      {loading ? <Spinner /> : projects.length === 0 ? (
        <EmptyState icon="🚀" title="No projects yet" desc="Launch your first idea and watch 20 AI agents build your complete launch plan in minutes."
          action={<Link to="/new-project"><Button>Start your first project</Button></Link>} />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {projects.map(p => (
            <Card key={p.id} style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <h3 style={{ fontSize: 15 }}>{p.idea_title}</h3>
                  <Badge color={STATUS_COLOR[p.status] || 'gray'}>{p.status}</Badge>
                  {p.is_public && <Badge color="success">🌍 Public</Badge>}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)', display: 'flex', gap: 12 }}>
                  <span>{p.industry}</span>
                  <span>{new Date(p.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  {p.score > 0 && <span style={{ color: 'var(--success)', fontWeight: 700 }}>{p.score}% score</span>}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <button onClick={() => togglePublic(p.id, p.is_public)} style={{
                  padding: '6px 12px', borderRadius: 6, fontSize: 12, border: '1.5px solid var(--border)',
                  background: 'var(--bg3)', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'var(--font-body)'
                }}>
                  {p.is_public ? '🔒 Make Private' : '🌍 Make Public'}
                </button>

                {p.status === 'completed' && (
                  <>
                    <Link to={`/projects/${p.id}/debate`}><button style={{ padding: '6px 12px', borderRadius: 6, fontSize: 12, border: '1.5px solid var(--border)', background: 'var(--bg3)', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>⚔️ Debate</button></Link>
                    <Link to={`/projects/${p.id}/stress-test`}><button style={{ padding: '6px 12px', borderRadius: 6, fontSize: 12, border: '1.5px solid var(--border)', background: 'var(--bg3)', color: 'var(--muted)', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>💀 Stress Test</button></Link>
                  </>
                )}

                <Link to={p.status === 'completed' ? `/projects/${p.id}` : `/projects/${p.id}/live`}>
                  <Button variant="secondary" style={{ padding: '6px 16px', fontSize: 13 }}>
                    {p.status === 'completed' ? 'View Results →' : 'View Live →'}
                  </Button>
                </Link>

                <button onClick={() => deleteProject(p.id)} style={{ padding: '6px 10px', borderRadius: 6, fontSize: 13, border: '1.5px solid var(--danger-light)', background: 'var(--danger-light)', color: 'var(--danger)', cursor: 'pointer' }}>🗑</button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </PageWrapper>
  )
}
