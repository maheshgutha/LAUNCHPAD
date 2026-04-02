import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'
import { Button } from '../components/UI'

export default function Register() {
  const [form, setForm] = useState({ email: '', password: '', full_name: '', company_name: '', role: 'founder' })
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email: form.email, password: form.password,
      options: { data: { full_name: form.full_name, role: form.role, company_name: form.company_name } }
    })
    if (error) { setLoading(false); return toast.error(error.message) }
    if (data.user) {
      await supabase.from('users').upsert({ id: data.user.id, email: form.email, full_name: form.full_name, role: form.role, company_name: form.company_name })
    }
    setLoading(false)
    toast.success('Account created! Welcome to LaunchMind AI 🚀')
    nav(form.role === 'investor' ? '/investor' : '/dashboard')
  }

  const roles = [
    { id: 'founder', icon: '🚀', label: 'Startup Founder', desc: 'Submit ideas, run 20 agents, get full plans' },
    { id: 'investor', icon: '💼', label: 'Investor', desc: 'Browse startups, connect with founders' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8f9fc 0%, #eef2ff 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 460 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Link to="/" style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 26, color: 'var(--text)' }}>
            <span style={{ color: 'var(--accent)' }}>Launch</span>Mind AI
          </Link>
          <h1 style={{ fontSize: '1.6rem', marginTop: 16, marginBottom: 6 }}>Create your account</h1>
          <p style={{ color: 'var(--muted)' }}>Free forever. No credit card needed.</p>
        </div>

        <div style={{ background: '#fff', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 32, boxShadow: 'var(--shadow)' }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontSize: 13, color: 'var(--text2)', display: 'block', marginBottom: 10, fontWeight: 500 }}>I am a...</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {roles.map(r => (
                <button key={r.id} type="button" onClick={() => set('role', r.id)} style={{
                  padding: 14, borderRadius: 10, textAlign: 'left', cursor: 'pointer', transition: 'all 0.15s',
                  background: form.role === r.id ? 'var(--accent-light)' : 'var(--bg3)',
                  border: `2px solid ${form.role === r.id ? 'var(--accent)' : 'var(--border)'}`,
                  fontFamily: 'var(--font-body)'
                }}>
                  <div style={{ fontSize: 20, marginBottom: 4 }}>{r.icon}</div>
                  <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--text)', marginBottom: 3 }}>{r.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>{r.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            {[['full_name', 'Full Name', 'Ravi Kumar', 'text'], ['company_name', 'Company / Startup', 'My Startup Inc.', 'text'], ['email', 'Email', 'you@example.com', 'email'], ['password', 'Password', 'Min 8 characters', 'password']].map(([k, l, p, t]) => (
              <div key={k}>
                <label style={{ fontSize: 13, color: 'var(--text2)', display: 'block', marginBottom: 6, fontWeight: 500 }}>{l}</label>
                <input type={t} placeholder={p} value={form[k]} onChange={e => set(k, e.target.value)} required={k !== 'company_name'} />
              </div>
            ))}
            <Button type="submit" loading={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 4, padding: '11px 20px' }}>
              Create account →
            </Button>
          </form>
        </div>
        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--muted)', fontSize: 14 }}>
          Have an account? <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
