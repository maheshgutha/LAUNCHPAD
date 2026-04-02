import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { PageWrapper, Card, Button, Badge } from '../components/UI'
import { DEMO_PROJECT, DEMO_OUTPUTS } from '../data/demoData'
import toast from 'react-hot-toast'

const SCENARIOS = [
  { label: '2× Budget', emoji: '💰', changes: { budget_multiplier: 2, note: 'Double the total budget' } },
  { label: 'Half Budget', emoji: '✂️', changes: { budget_multiplier: 0.5, note: 'Cut budget by 50%' } },
  { label: 'B2B Instead of B2C', emoji: '🏢', changes: { target_market: 'Enterprise B2B customers instead of consumers' } },
  { label: 'Launch in 1 Month', emoji: '⚡', changes: { timeline: '1 month aggressive launch, skip nice-to-haves' } },
  { label: 'Bootstrapped Only', emoji: '🌱', changes: { funding: 'No external funding, self-funded only' } },
  { label: 'Global Launch', emoji: '🌍', changes: { market: 'Launch in India, US, and UK simultaneously' } },
]

export default function WhatIf() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [outputs, setOutputs] = useState({})
  const [custom, setCustom] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [activeScenario, setActiveScenario] = useState(null)

  useEffect(() => {
    if (id === 'demo-001') { setProject(DEMO_PROJECT); setOutputs(DEMO_OUTPUTS); return }
    supabase.from('projects').select('*, agent_outputs(agent_name, output_json)').eq('id', id).single()
      .then(({ data }) => {
        if (!data) { setProject(DEMO_PROJECT); setOutputs(DEMO_OUTPUTS); return }
        setProject(data)
        const out = {}
        data.agent_outputs?.forEach(o => { out[o.agent_name] = o.output_json })
        setOutputs(out)
      })
  }, [id])

  const run = async (changes, scenario) => {
    setLoading(true); setResult(null); setActiveScenario(scenario || null)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')
      const res = await fetch('/api/launch/what-if', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({ context: { title: project?.idea_title, description: project?.idea_description }, agentOutputs: outputs, changes })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setResult(data)
    } catch (err) { toast.error(err.message) }
    setLoading(false)
  }

  const newScore = result?.new_success_probability || 0
  const scoreColor = newScore > 70 ? 'var(--success)' : newScore > 40 ? 'var(--warning)' : 'var(--danger)'

  return (
    <PageWrapper>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: 6 }}>🔮 What-If Simulator</h1>
          <p style={{ color: 'var(--muted)' }}>Change any variable and see how it instantly impacts your entire launch plan, budget, and success probability.</p>
        </div>

        {/* Quick scenarios */}
        <Card style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 12 }}>Quick scenarios</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
            {SCENARIOS.map(s => (
              <button key={s.label} onClick={() => run(s.changes, s.label)} disabled={loading} style={{
                padding: '12px 14px', borderRadius: 10, textAlign: 'left', cursor: 'pointer',
                background: activeScenario === s.label ? 'var(--accent-light)' : 'var(--bg3)',
                border: `1.5px solid ${activeScenario === s.label ? 'var(--accent)' : 'var(--border)'}`,
                fontFamily: 'var(--font-body)', transition: 'all 0.15s'
              }}
                onMouseEnter={e => { if (activeScenario !== s.label) e.currentTarget.style.borderColor = 'var(--accent)' }}
                onMouseLeave={e => { if (activeScenario !== s.label) e.currentTarget.style.borderColor = 'var(--border)' }}>
                <div style={{ fontSize: 20, marginBottom: 4 }}>{s.emoji}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{s.label}</div>
              </button>
            ))}
          </div>
        </Card>

        {/* Custom */}
        <Card style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 10 }}>Or describe your own scenario</div>
          <textarea rows={3} placeholder="e.g. What if we only target Mumbai instead of all of India? What if we add a subscription model instead of per-order pricing?" value={custom} onChange={e => setCustom(e.target.value)} style={{ marginBottom: 12, resize: 'vertical' }} />
          <Button onClick={() => run({ custom }, 'custom')} loading={loading} style={{ width: '100%', justifyContent: 'center' }} disabled={!custom.trim()}>
            🔮 Simulate This Scenario
          </Button>
        </Card>

        {/* Result */}
        {result && !loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, animation: 'fadeIn 0.4s ease' }}>
            <Card style={{ background: 'var(--accent-light)', border: '1.5px solid var(--accent)' }}>
              <h3 style={{ marginBottom: 12, color: 'var(--accent)' }}>📊 Scenario: {activeScenario}</h3>
              <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7, marginBottom: 16 }}>{result.impact_summary}</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10 }}>
                {[
                  ['New Success %', `${newScore}%`, scoreColor, scoreColor + '15'],
                  ['Budget Change', result.budget_change ? (result.budget_change.difference > 0 ? `+${result.budget_change.difference}` : `${result.budget_change.difference}`) : '—', 'var(--info)', 'var(--info-light)'],
                  ['Timeline', result.timeline_change ? `${result.timeline_change.new_weeks}w` : '—', 'var(--warning)', 'var(--warning-light)'],
                ].map(([label, val, color, bg]) => (
                  <div key={label} style={{ background: bg, border: `1px solid ${color}30`, borderRadius: 10, padding: '14px', textAlign: 'center' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-head)', color }}>{val}</div>
                    <div style={{ fontSize: 12, color, opacity: 0.8, marginTop: 3 }}>{label}</div>
                  </div>
                ))}
              </div>
            </Card>

            {result.new_opportunities?.length > 0 && (
              <Card style={{ background: 'var(--success-light)', border: '1.5px solid var(--success)' }}>
                <h3 style={{ color: 'var(--success)', marginBottom: 12, fontSize: 15 }}>✅ New Opportunities This Creates</h3>
                <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {result.new_opportunities.map((o, i) => <li key={i} style={{ color: 'var(--text2)', fontSize: 13 }}>{o}</li>)}
                </ul>
              </Card>
            )}

            {result.new_risks?.length > 0 && (
              <Card style={{ background: 'var(--warning-light)', border: '1.5px solid var(--warning)' }}>
                <h3 style={{ color: 'var(--warning)', marginBottom: 12, fontSize: 15 }}>⚠️ New Risks Introduced</h3>
                <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {result.new_risks.map((r, i) => <li key={i} style={{ color: 'var(--text2)', fontSize: 13 }}>{r}</li>)}
                </ul>
              </Card>
            )}

            {result.recommendation && (
              <Card>
                <h3 style={{ color: 'var(--accent)', marginBottom: 8, fontSize: 15 }}>💡 AI Recommendation</h3>
                <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7 }}>{result.recommendation}</p>
              </Card>
            )}

            <Button onClick={() => { setResult(null); setActiveScenario(null) }} variant="secondary" style={{ justifyContent: 'center' }}>
              🔄 Try Another Scenario
            </Button>
          </div>
        )}
      </div>
    </PageWrapper>
  )
}
