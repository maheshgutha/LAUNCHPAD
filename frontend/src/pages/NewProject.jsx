// NewProject.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { PageWrapper, Button, Card } from '../components/UI'
import toast from 'react-hot-toast'

const industries = ['Technology','Food & Beverage','Healthcare','Education','Fintech','E-commerce','Logistics','Entertainment','Real Estate','AgriTech','CleanTech','Other']
const budgets = ['Under ₹5L','₹5L – ₹20L','₹20L – ₹1Cr','₹1Cr+','Bootstrapped']

export function NewProject() {
  const nav = useNavigate()
  const [form, setForm] = useState({ title: '', description: '', industry: 'Technology', target_market: '', budget_range: '₹20L – ₹1Cr' })
  const [loading, setLoading] = useState(false)
  const [listening, setListening] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window)) return toast.error('Voice not supported in this browser')
    const r = new window.webkitSpeechRecognition()
    r.lang = 'en-IN'; setListening(true)
    r.onresult = (e) => { set('description', e.results[0][0].transcript); setListening(false); toast.success('Voice captured!') }
    r.onerror = () => { setListening(false); toast.error('Voice capture failed') }
    r.start()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.description) return toast.error('Fill in all required fields')
    setLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { nav('/login'); return }
      const { data: project, error } = await supabase.from('projects').insert({
        user_id: session.user.id, idea_title: form.title, idea_description: form.description,
        industry: form.industry, target_market: form.target_market, budget_range: form.budget_range,
        status: 'running', created_at: new Date().toISOString()
      }).select().single()
      if (error) throw new Error(error.message)
      toast.success('Project created! Starting 20 AI agents...')
      nav(`/projects/${project.id}/live`, { state: { formData: form, projectId: project.id } })
    } catch (err) {
      toast.error(err.message || 'Failed to create project')
    }
    setLoading(false)
  }

  return (
    <PageWrapper>
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: '2rem', marginBottom: 6 }}>🚀 Launch your idea</h1>
          <p style={{ color: 'var(--muted)' }}>Tell us your idea. 20 AI experts will build your complete launch plan in real-time.</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ fontSize: 13, color: 'var(--text2)', display: 'block', marginBottom: 8, fontWeight: 500 }}>Idea Title *</label>
              <input placeholder="e.g. Home-cooked food delivery for college students" value={form.title} onChange={e => set('title', e.target.value)} required />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label style={{ fontSize: 13, color: 'var(--text2)', fontWeight: 500 }}>Describe your idea *</label>
                <button type="button" onClick={startVoice} style={{ padding: '5px 12px', borderRadius: 6, border: '1.5px solid var(--border)', background: listening ? 'var(--danger-light)' : 'var(--bg3)', color: listening ? 'var(--danger)' : 'var(--muted)', fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font-body)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  🎤 {listening ? 'Listening...' : 'Voice input'}
                </button>
              </div>
              <textarea rows={5} placeholder="What does your product do? Who is it for? What problem does it solve?" value={form.description} onChange={e => set('description', e.target.value)} required style={{ resize: 'vertical' }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label style={{ fontSize: 13, color: 'var(--text2)', display: 'block', marginBottom: 8, fontWeight: 500 }}>Industry</label>
                <select value={form.industry} onChange={e => set('industry', e.target.value)}>
                  {industries.map(i => <option key={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, color: 'var(--text2)', display: 'block', marginBottom: 8, fontWeight: 500 }}>Budget Range</label>
                <select value={form.budget_range} onChange={e => set('budget_range', e.target.value)}>
                  {budgets.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label style={{ fontSize: 13, color: 'var(--text2)', display: 'block', marginBottom: 8, fontWeight: 500 }}>Target Market</label>
              <input placeholder="e.g. College students aged 18-24 in Hyderabad" value={form.target_market} onChange={e => set('target_market', e.target.value)} />
            </div>

            <div style={{ background: 'var(--accent-light)', border: '1px solid var(--accent)', borderRadius: 8, padding: 14, fontSize: 13, color: 'var(--accent)' }}>
              🤖 <strong>21 AI agents</strong> will analyze your idea across 6 phases — Research, Planning, Business, GTM, Validation, and Final Score.
            </div>

            <Button type="submit" loading={loading} style={{ justifyContent: 'center', padding: '13px 20px', fontSize: 15 }}>
              🚀 Launch AI Analysis
            </Button>
          </form>
        </Card>
      </div>
    </PageWrapper>
  )
}

export default NewProject
