import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useState } from 'react'

export function Navbar() {
  const { user, signOut } = useAuth()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const role = user?.user_metadata?.role

  const active = (path) => pathname.startsWith(path) ? { color: 'var(--accent)', fontWeight: 600 } : {}

  return (
    <nav style={{
      background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)',
      borderBottom: '1.5px solid var(--border)', padding: '0 28px',
      height: 62, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 8px rgba(0,0,0,0.06)'
    }}>
      <Link to="/" style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: 20, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{ color: 'var(--accent)' }}>Launch</span>Mind
        <span style={{ background: 'var(--accent)', color: '#fff', fontSize: 10, padding: '2px 6px', borderRadius: 6, marginLeft: 4, fontWeight: 600 }}>AI</span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <NavLink to="/feed" label="Feed" active={active('/feed')} />
        <NavLink to="/battle" label="Battle Arena" active={active('/battle')} />
        {user && role === 'founder' && <>
          <NavLink to="/dashboard" label="Dashboard" active={active('/dashboard')} />
          <NavLink to="/cofounder" label="AI Co-Founder" active={active('/cofounder')} />
        </>}
        {user && role === 'investor' && <NavLink to="/investor" label="Investor Hub" active={active('/investor')} />}
        {user && role === 'admin' && <NavLink to="/admin" label="Admin" active={active('/admin')} />}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {user ? (
          <>
            <Link to="/profile" style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 13, fontFamily: 'var(--font-head)' }}>
              {(user.user_metadata?.full_name || user.email || 'U')[0].toUpperCase()}
            </Link>
            <button onClick={() => { signOut(); nav('/') }} style={{ padding: '7px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg3)', border: '1.5px solid var(--border)', color: 'var(--muted)', fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
              Sign out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ padding: '7px 16px', borderRadius: 'var(--radius-sm)', color: 'var(--text2)', fontSize: 14 }}>Login</Link>
            <Link to="/register">
              <button className="btn btn-primary" style={{ padding: '8px 18px', fontSize: 14 }}>Get started</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}

function NavLink({ to, label, active }) {
  return (
    <Link to={to} style={{ padding: '6px 14px', borderRadius: 8, fontSize: 14, color: 'var(--muted)', transition: 'all 0.15s', ...active }}>
      {label}
    </Link>
  )
}

export function Button({ children, onClick, variant = 'primary', loading, style: sx, type = 'button', disabled }) {
  const cls = { primary: 'btn-primary', secondary: 'btn-secondary', danger: 'btn-danger', ghost: 'btn-ghost' }
  return (
    <button type={type} onClick={onClick} disabled={loading || disabled} className={`btn ${cls[variant] || 'btn-primary'}`} style={sx}>
      {loading && <div className="spinner" style={{ width: 15, height: 15 }} />}
      {children}
    </button>
  )
}

export function Card({ children, style: sx, hover }) {
  return (
    <div className="card" style={{ transition: hover ? 'all 0.15s' : undefined, ...sx }}
      onMouseEnter={hover ? e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(79,70,229,0.1)' } : undefined}
      onMouseLeave={hover ? e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)' } : undefined}
    >
      {children}
    </div>
  )
}

export function Badge({ children, color = 'accent' }) {
  const map = {
    accent: { bg: 'var(--accent-light)', color: 'var(--accent)' },
    success: { bg: 'var(--success-light)', color: 'var(--success)' },
    warning: { bg: 'var(--warning-light)', color: 'var(--warning)' },
    danger: { bg: 'var(--danger-light)', color: 'var(--danger)' },
    info: { bg: 'var(--info-light)', color: 'var(--info)' },
    gray: { bg: 'var(--bg3)', color: 'var(--muted)' },
    teal: { bg: '#ecfeff', color: '#0891b2' },
  }
  const c = map[color] || map.accent
  return <span className="badge" style={{ background: c.bg, color: c.color }}>{children}</span>
}

export function Spinner({ size = 32 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
      <div className="spinner" style={{ width: size, height: size }} />
    </div>
  )
}

export function PageWrapper({ children, maxWidth = 1100 }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <main style={{ maxWidth, margin: '0 auto', padding: '32px 24px' }}>
        {children}
      </main>
    </div>
  )
}

export function StatCard({ label, value, color = 'var(--accent)', icon }) {
  return (
    <Card style={{ textAlign: 'center', padding: '20px 16px' }}>
      {icon && <div style={{ fontSize: 24, marginBottom: 8 }}>{icon}</div>}
      <div style={{ fontSize: 28, fontFamily: 'var(--font-head)', fontWeight: 800, color, marginBottom: 4 }}>{value}</div>
      <div style={{ color: 'var(--muted)', fontSize: 13 }}>{label}</div>
    </Card>
  )
}

export function SectionHeader({ title, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
      <h2 style={{ fontSize: '1.2rem' }}>{title}</h2>
      {action}
    </div>
  )
}

export function EmptyState({ icon, title, desc, action }) {
  return (
    <Card style={{ textAlign: 'center', padding: '56px 24px' }}>
      {icon && <div style={{ fontSize: 52, marginBottom: 16 }}>{icon}</div>}
      <h3 style={{ marginBottom: 8, color: 'var(--text2)' }}>{title}</h3>
      {desc && <p style={{ color: 'var(--muted)', marginBottom: 20, maxWidth: 360, margin: '0 auto 20px' }}>{desc}</p>}
      {action}
    </Card>
  )
}

export function PhaseTag({ phase }) {
  const colors = {
    'Phase 1 — Research': '#0ea5e9',
    'Phase 2 — Planning': '#6366f1',
    'Phase 3 — Business': '#f59e0b',
    'Phase 4 — GTM': '#f97316',
    'Phase 5 — Validation': '#dc2626',
    'Phase 6 — Final Score': '#059669',
  }
  const c = colors[phase] || '#64748b'
  return (
    <span style={{ fontSize: 11, fontWeight: 600, color: c, background: c + '15', padding: '2px 8px', borderRadius: 20 }}>
      {phase}
    </span>
  )
}
