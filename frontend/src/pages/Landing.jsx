import { Link } from 'react-router-dom'
import { Navbar } from '../components/UI'
import { DEMO_AGENTS } from '../data/demoData'

const features = [
  { icon: '🤖', title: '20 AI Expert Agents', desc: 'Product Manager, Finance, Marketing, Legal and 16 more specialists — all collaborating on your idea simultaneously.' },
  { icon: '⚔️', title: 'Live Agent Debates', desc: 'Watch Finance argue with Marketing in real-time. Agents challenge each other to find the best strategy for you.' },
  { icon: '💀', title: 'Stress Test Mode', desc: "Devil's Advocate AI attacks your idea from every angle — finding fatal flaws before you spend a single rupee." },
  { icon: '🧠', title: 'AI Co-Founder', desc: 'A persistent AI advisor with memory of all your conversations. Available 24/7, knows your entire journey.' },
  { icon: '🏟️', title: 'Startup Battle Arena', desc: 'Pit two ideas against each other. Community votes. Agents score. The best idea wins featured placement.' },
  { icon: '🔮', title: 'What-If Simulator', desc: 'Change budget, timeline, or market — watch your entire plan recalculate in real time.' },
]

export default function Landing() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      {/* Hero */}
      <section style={{ textAlign: 'center', padding: '80px 24px 60px', maxWidth: 800, margin: '0 auto' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--accent-light)', border: '1px solid var(--accent)', borderRadius: 20, padding: '5px 14px', fontSize: 13, color: 'var(--accent)', fontWeight: 500, marginBottom: 24 }}>
          <span>🚀</span> The World's First AI Startup War Room
        </div>
        <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.6rem)', marginBottom: 20, letterSpacing: -1.5, lineHeight: 1.1 }}>
          Launch smarter with<br />
          <span style={{ color: 'var(--accent)' }}>20 AI experts</span> on your team
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: 18, maxWidth: 560, margin: '0 auto 36px', lineHeight: 1.7 }}>
          Type your idea. Watch 20 specialized AI agents debate, plan, stress-test, and build your complete launch strategy — in minutes, not months.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register">
            <button className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 16, borderRadius: 10 }}>
              Start free — no credit card →
            </button>
          </Link>
          <Link to="/projects/demo-001">
            <button className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: 16, borderRadius: 10 }}>
              View live demo
            </button>
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section style={{ background: 'var(--bg2)', borderTop: '1.5px solid var(--border)', borderBottom: '1.5px solid var(--border)', padding: '28px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 64, flexWrap: 'wrap', maxWidth: 800, margin: '0 auto' }}>
          {[['20', 'AI Agents'], ['6', 'Launch Phases'], ['< 5 min', 'Full Plan'], ['₹0', 'To Start']].map(([n, l]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontFamily: 'var(--font-head)', fontWeight: 800, color: 'var(--accent)' }}>{n}</div>
              <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Agent showcase */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '60px 24px 40px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 8 }}>Meet your AI team</h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 36, fontSize: 15 }}>21 specialized agents. 6 phases. One complete launch plan.</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 10 }}>
          {DEMO_AGENTS.map(a => (
            <div key={a.key} style={{ background: 'var(--bg2)', border: '1.5px solid var(--border)', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = a.color; e.currentTarget.style.boxShadow = `0 4px 16px ${a.color}20` }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}>
              <div style={{ width: 34, height: 34, borderRadius: 8, background: a.color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>{a.icon}</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)' }}>{a.name}</div>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1 }}>{a.phase.split('—')[1]?.trim() || a.phase}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ maxWidth: 1100, margin: '0 auto', padding: '20px 24px 80px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 8 }}>Everything you need to launch</h2>
        <p style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 36 }}>Features that no other platform offers</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {features.map(f => (
            <div key={f.title} style={{ background: 'var(--bg2)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', padding: 24 }}>
              <div style={{ fontSize: 28, marginBottom: 12 }}>{f.icon}</div>
              <h3 style={{ fontSize: 16, marginBottom: 8 }}>{f.title}</h3>
              <p style={{ color: 'var(--muted)', fontSize: 14, lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'var(--accent)', padding: '60px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2rem', color: '#fff', marginBottom: 12 }}>Ready to validate your idea?</h2>
        <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: 28, fontSize: 16 }}>Join founders using LaunchMind to build smarter, faster.</p>
        <Link to="/register">
          <button style={{ padding: '14px 36px', background: '#fff', color: 'var(--accent)', border: 'none', borderRadius: 10, fontSize: 16, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
            Create free account
          </button>
        </Link>
      </section>

      <footer style={{ background: 'var(--bg2)', borderTop: '1.5px solid var(--border)', padding: '24px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
        © 2024 LaunchMind AI · Built for Hackathon 2024
      </footer>
    </div>
  )
}
