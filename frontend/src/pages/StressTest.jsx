import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { PageWrapper, Card, Button, Badge, Spinner } from '../components/UI'
import { DEMO_PROJECT, DEMO_OUTPUTS } from '../data/demoData'
import toast from 'react-hot-toast'

export default function StressTest() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [outputs, setOutputs] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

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

  const runTest = async () => {
    setLoading(true); setResult(null)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')
      const res = await fetch('/api/launch/stress-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` },
        body: JSON.stringify({
          context: { title: project?.idea_title, description: project?.idea_description, industry: project?.industry },
          agentOutputs: outputs
        })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setResult(data)
    } catch (err) {
      toast.error(err.message || 'Stress test failed')
    }
    setLoading(false)
  }

  const killScore = result?.overall_kill_score || 0
  const killColor = killScore > 7 ? 'var(--danger)' : killScore > 4 ? 'var(--warning)' : 'var(--success)'
  const killBg = killScore > 7 ? 'var(--danger-light)' : killScore > 4 ? 'var(--warning-light)' : 'var(--success-light)'

  return (
    <PageWrapper>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.8rem', marginBottom: 6 }}>💀 Stress Test Mode</h1>
          <p style={{ color: 'var(--muted)' }}>
            Our Devil's Advocate AI will <strong style={{ color: 'var(--danger)' }}>aggressively attack your idea</strong> — finding every fatal flaw before you invest money.
            The stronger your idea, the better it survives.
          </p>
        </div>

        {!result && !loading && (
          <Card style={{ textAlign: 'center', padding: '56px 24px' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>💀</div>
            <h2 style={{ marginBottom: 10 }}>Ready to be challenged?</h2>
            <p style={{ color: 'var(--muted)', marginBottom: 28, maxWidth: 400, margin: '0 auto 28px', lineHeight: 1.7 }}>
              AI will attack your startup from every angle — market flaws, execution risks, financial holes, and competitive threats. This is what makes your idea stronger.
            </p>
            <Button onClick={runTest} variant="danger" style={{ justifyContent: 'center', padding: '13px 32px', fontSize: 15 }}>
              💀 Run Stress Test on {project?.idea_title}
            </Button>
          </Card>
        )}

        {loading && (
          <Card style={{ textAlign: 'center', padding: 40 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>💀</div>
            <Spinner size={32} />
            <p style={{ color: 'var(--muted)', marginTop: 16 }}>AI is attacking your idea from every angle...</p>
          </Card>
        )}

        {result && !loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, animation: 'fadeIn 0.4s ease' }}>
            {/* Kill Score */}
            <Card style={{ textAlign: 'center', padding: 28, background: killBg, border: `2px solid ${killColor}` }}>
              <div style={{ fontSize: 60, fontFamily: 'var(--font-head)', fontWeight: 800, color: killColor }}>{killScore}/10</div>
              <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Kill Score</div>
              <Badge color={killScore > 7 ? 'danger' : killScore > 4 ? 'warning' : 'success'}>
                Survivability: {result.survivability}
              </Badge>
              <p style={{ color: 'var(--muted)', marginTop: 12, fontSize: 13 }}>
                {killScore > 7 ? 'High risk — major pivots needed before launch' : killScore > 4 ? 'Moderate risk — addressable with the right strategy' : 'Strong idea — survives most attack vectors'}
              </p>
            </Card>

            {/* Fatal Flaws */}
            {result.fatal_flaws?.length > 0 && (
              <Card>
                <h3 style={{ color: 'var(--danger)', marginBottom: 14, fontSize: 15 }}>⚠️ Fatal Flaws</h3>
                {result.fatal_flaws.map((f, i) => (
                  <div key={i} style={{ padding: 14, background: 'var(--danger-light)', border: '1px solid var(--danger)', borderRadius: 10, marginBottom: 10, borderLeft: '4px solid var(--danger)' }}>
                    <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text)' }}>{f.flaw || f}</div>
                    {f.why_fatal && <div style={{ color: 'var(--muted)', fontSize: 13 }}>{f.why_fatal}</div>}
                    {f.severity && <div style={{ marginTop: 8 }}><Badge color="danger">Severity: {f.severity}/10</Badge></div>}
                  </div>
                ))}
              </Card>
            )}

            {/* Attack categories */}
            {[
              ['🏪 Market Attacks', result.market_attacks, 'warning'],
              ['⚔️ Competitive Threats', result.competitive_threats, 'danger'],
              ['⚙️ Execution Risks', result.execution_risks, 'warning'],
              ['💸 Financial Holes', result.financial_holes, 'danger'],
            ].filter(([, items]) => items?.length > 0).map(([title, items, color]) => (
              <Card key={title}>
                <h3 style={{ marginBottom: 12, fontSize: 15 }}>{title}</h3>
                <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {items.map((item, i) => <li key={i} style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.5 }}>{item}</li>)}
                </ul>
              </Card>
            ))}

            {/* Survive tips */}
            {result.how_to_survive?.length > 0 && (
              <Card style={{ background: 'var(--success-light)', border: '1.5px solid var(--success)' }}>
                <h3 style={{ color: 'var(--success)', marginBottom: 12, fontSize: 15 }}>🛡️ How to Survive These Attacks</h3>
                <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {result.how_to_survive.map((s, i) => <li key={i} style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.5 }}>{s}</li>)}
                </ul>
              </Card>
            )}

            <Button onClick={runTest} variant="secondary" style={{ justifyContent: 'center' }}>🔄 Run Again</Button>
          </div>
        )}
      </div>
    </PageWrapper>
  )
}
