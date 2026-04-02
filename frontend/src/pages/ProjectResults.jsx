import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { PageWrapper, Card, Badge, Button, Spinner, PhaseTag } from '../components/UI'
import { DEMO_PROJECT, DEMO_OUTPUTS, DEMO_AGENTS } from '../data/demoData'
import { Doughnut, Bar } from 'react-chartjs-2'
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js'
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement)

export default function ProjectResults() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [outputs, setOutputs] = useState({})
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id === 'demo-001') {
      setProject(DEMO_PROJECT)
      setOutputs(DEMO_OUTPUTS)
      setLoading(false)
      return
    }
    supabase.from('projects').select('*, agent_outputs(*)').eq('id', id).single()
      .then(({ data }) => {
        if (!data) { setProject(DEMO_PROJECT); setOutputs(DEMO_OUTPUTS); setLoading(false); return }
        setProject(data)
        const out = {}
        data.agent_outputs?.forEach(o => { out[o.agent_name] = o.output_json })
        setOutputs(out)
        setLoading(false)
      })
  }, [id])

  if (loading) return <PageWrapper><Spinner /></PageWrapper>
  if (!project) return <PageWrapper><p>Project not found</p></PageWrapper>

  const score = outputs.analytics?.success_probability || project.score || 0
  const finance = outputs.finance || {}
  const TABS = ['overview', 'research', 'planning', 'business', 'marketing', 'validation', 'agents', 'report']

  return (
    <PageWrapper maxWidth={1160}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Link to="/projects" style={{ color: 'var(--muted)', fontSize: 13 }}>← Projects</Link>
              {project.is_public && <Badge color="success">Public</Badge>}
            </div>
            <h1 style={{ fontSize: '1.9rem', marginBottom: 6 }}>{project.idea_title}</h1>
            <p style={{ color: 'var(--muted)', fontSize: 14 }}>{project.industry} · {project.target_market}</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link to={`/projects/${id}/debate`}><Button variant="secondary">⚔️ Debate</Button></Link>
            <Link to={`/projects/${id}/stress-test`}><Button variant="secondary">💀 Stress Test</Button></Link>
            <Link to={`/projects/${id}/what-if`}><Button variant="secondary">🔮 What-If</Button></Link>
          </div>
        </div>
      </div>

      {/* Score & KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Success Score', value: `${score}%`, color: score > 70 ? 'var(--success)' : score > 40 ? 'var(--warning)' : 'var(--danger)', bg: score > 70 ? 'var(--success-light)' : score > 40 ? 'var(--warning-light)' : 'var(--danger-light)' },
          { label: 'VC Readiness', value: `${outputs.investor_relations?.vc_readiness_score || 71}%`, color: 'var(--accent)', bg: 'var(--accent-light)' },
          { label: 'Total Budget', value: finance.total_budget || '₹45L', color: 'var(--info)', bg: 'var(--info-light)' },
          { label: 'Break-even', value: `Month ${finance.break_even_month || 8}`, color: 'var(--warning)', bg: 'var(--warning-light)' },
          { label: 'Dev Timeline', value: `${outputs.engineering?.timeline_weeks || 14} weeks`, color: '#7c3aed', bg: '#f3e8ff' },
          { label: 'Funding Ask', value: outputs.investor_relations?.funding_ask || '₹1.5Cr', color: 'var(--success)', bg: 'var(--success-light)' },
        ].map(c => (
          <div key={c.label} style={{ background: c.bg, border: `1.5px solid ${c.color}30`, borderRadius: 'var(--radius)', padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontFamily: 'var(--font-head)', fontWeight: 800, color: c.color }}>{c.value}</div>
            <div style={{ color: c.color, fontSize: 12, marginTop: 3, opacity: 0.8 }}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <Card style={{ marginBottom: 24, padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontWeight: 600 }}>Launch Success Probability</span>
          <span style={{ fontWeight: 800, fontSize: 20, color: score > 70 ? 'var(--success)' : score > 40 ? 'var(--warning)' : 'var(--danger)' }}>{score}%</span>
        </div>
        <div style={{ background: 'var(--bg3)', borderRadius: 8, height: 12, overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 8, width: `${score}%`, background: score > 70 ? 'var(--success)' : score > 40 ? 'var(--warning)' : 'var(--danger)', transition: 'width 1s ease' }} />
        </div>
        {outputs.analytics?.final_recommendation && (
          <p style={{ marginTop: 10, color: 'var(--muted)', fontSize: 13 }}>💡 {outputs.analytics.final_recommendation}</p>
        )}
      </Card>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20, borderBottom: '1.5px solid var(--border)', paddingBottom: 12 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            padding: '7px 16px', borderRadius: 8, fontSize: 13, fontFamily: 'var(--font-body)', cursor: 'pointer', textTransform: 'capitalize',
            background: activeTab === t ? 'var(--accent)' : 'var(--bg3)',
            color: activeTab === t ? '#fff' : 'var(--muted)',
            border: `1.5px solid ${activeTab === t ? 'var(--accent)' : 'transparent'}`,
            fontWeight: activeTab === t ? 600 : 400
          }}>{t}</button>
        ))}
      </div>

      {activeTab === 'overview' && <OverviewTab outputs={outputs} finance={finance} />}
      {activeTab === 'research' && <ResearchTab outputs={outputs} />}
      {activeTab === 'planning' && <PlanningTab outputs={outputs} />}
      {activeTab === 'business' && <BusinessTab outputs={outputs} finance={finance} />}
      {activeTab === 'marketing' && <MarketingTab outputs={outputs} />}
      {activeTab === 'validation' && <ValidationTab outputs={outputs} />}
      {activeTab === 'agents' && <AgentsTab outputs={outputs} />}
      {activeTab === 'report' && <ReportTab project={project} outputs={outputs} score={score} id={id} />}
    </PageWrapper>
  )
}

function Section({ title, children, color = 'var(--accent)' }) {
  return (
    <Card style={{ marginBottom: 14 }}>
      <h3 style={{ fontSize: 14, fontFamily: 'var(--font-head)', marginBottom: 14, color, display: 'flex', alignItems: 'center', gap: 6 }}>{title}</h3>
      {children}
    </Card>
  )
}

function List({ items }) {
  if (!items || items.length === 0) return <p style={{ color: 'var(--muted)', fontSize: 13 }}>No data</p>
  return (
    <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
      {items.map((item, i) => (
        <li key={i} style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.5 }}>
          {typeof item === 'string' ? item : typeof item === 'object' ? JSON.stringify(item) : String(item)}
        </li>
      ))}
    </ul>
  )
}

function KV({ data, skip = [] }) {
  if (!data) return null
  const entries = Object.entries(data).filter(([k, v]) => !skip.includes(k) && (typeof v === 'string' || typeof v === 'number') && String(v).length < 80)
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
      {entries.map(([k, v]) => (
        <div key={k} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 14px' }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{k.replace(/_/g, ' ')}</div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{String(v)}</div>
        </div>
      ))}
    </div>
  )
}

function OverviewTab({ outputs, finance }) {
  const budgetData = finance.cost_breakdown ? {
    labels: Object.keys(finance.cost_breakdown),
    datasets: [{ data: Object.values(finance.cost_breakdown), backgroundColor: ['#4f46e5','#0891b2','#f59e0b','#dc2626','#059669'], borderWidth: 0 }]
  } : null
  const risks = outputs.risk_assessment?.risks || []

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      <Section title="📊 Budget Breakdown">
        {budgetData ? (
          <div style={{ maxWidth: 240, margin: '0 auto' }}>
            <Doughnut data={budgetData} options={{ plugins: { legend: { position: 'bottom', labels: { color: '#64748b', font: { size: 11 } } } } }} />
          </div>
        ) : <p style={{ color: 'var(--muted)', fontSize: 13 }}>No data</p>}
      </Section>

      <Section title="🛡️ Top Risks">
        {risks.slice(0, 5).map((r, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>{r.name || String(r)}</span>
            {r.severity && <Badge color={r.severity > 7 ? 'danger' : r.severity > 4 ? 'warning' : 'success'}>{r.severity}/10</Badge>}
          </div>
        ))}
      </Section>

      <Section title="✅ Key Strengths">
        <List items={outputs.analytics?.strengths} />
      </Section>

      <Section title="⚠️ Key Weaknesses">
        <List items={outputs.analytics?.weaknesses} />
      </Section>

      <Section title="📈 Unit Economics">
        <KV data={outputs.finance?.unit_economics} />
      </Section>

      <Section title="🎯 Success KPIs">
        <List items={outputs.analytics?.kpis} />
      </Section>
    </div>
  )
}

function ResearchTab({ outputs }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Section title="🔍 Market Research">
        <KV data={outputs.market_research} skip={['key_trends']} />
        {outputs.market_research?.key_trends && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>KEY TRENDS</div>
            <List items={outputs.market_research.key_trends} />
          </div>
        )}
      </Section>
      <Section title="🧠 Customer Personas">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
          {outputs.customer_psychology?.personas?.map((p, i) => (
            <div key={i} style={{ background: 'var(--accent-light)', border: '1.5px solid var(--accent)', borderRadius: 10, padding: 14 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>{p.name}, {p.age}</div>
              {p.college && <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>{p.college}</div>}
              <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 4 }}>😤 {p.pain}</div>
              <div style={{ fontSize: 13, color: 'var(--success)' }}>✨ {p.motivation}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>PAIN POINTS</div>
          <List items={outputs.customer_psychology?.pain_points} />
        </div>
      </Section>
      <Section title="🎯 Competitor Analysis">
        {outputs.competitor_scanner?.competitors?.map((c, i) => (
          <div key={i} style={{ background: 'var(--bg3)', borderRadius: 10, padding: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <strong style={{ fontSize: 14 }}>{c.name}</strong>
              <Badge color="info">{c.pricing}</Badge>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Badge color="success">✓ {c.strengths}</Badge>
              <Badge color="danger">✗ {c.weaknesses}</Badge>
              {c.market_share && <Badge color="gray">{c.market_share} market</Badge>}
            </div>
          </div>
        ))}
        {outputs.competitor_scanner?.your_advantage && (
          <div style={{ background: 'var(--success-light)', border: '1px solid var(--success)', borderRadius: 8, padding: 12, marginTop: 10, fontSize: 13, color: 'var(--success)' }}>
            🏆 Your edge: {outputs.competitor_scanner.your_advantage}
          </div>
        )}
      </Section>
    </div>
  )
}

function PlanningTab({ outputs }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Section title="🧑‍💼 MVP Features">
        <List items={outputs.product_manager?.mvp_features} />
      </Section>
      <Section title="🗺️ Product Roadmap">
        {outputs.product_manager?.roadmap && Object.entries(outputs.product_manager.roadmap).map(([k, v]) => (
          <div key={k} style={{ display: 'flex', gap: 14, padding: '10px 0', borderBottom: '1px solid var(--border)', alignItems: 'flex-start' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)', minWidth: 60, textTransform: 'uppercase' }}>{k}</span>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>{v}</span>
          </div>
        ))}
      </Section>
      <Section title="💻 Tech Stack">
        <KV data={outputs.engineering?.tech_stack} />
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
          {[['Timeline', `${outputs.engineering?.timeline_weeks || 14} weeks`], ['Team Size', outputs.engineering?.team_size], ['MVP', outputs.engineering?.mvp_timeline]].map(([k, v]) => v && (
            <div key={k} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 4 }}>{k}</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="⚖️ Legal Requirements">
        <List items={outputs.legal?.licenses_needed} />
        <div style={{ marginTop: 12 }}><List items={outputs.legal?.compliance_checklist} /></div>
      </Section>
    </div>
  )
}

function BusinessTab({ outputs, finance }) {
  const revData = finance.revenue_projections ? {
    labels: Object.keys(finance.revenue_projections),
    datasets: [{ label: 'Revenue (₹)', data: Object.values(finance.revenue_projections), backgroundColor: '#4f46e5', borderRadius: 6 }]
  } : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {revData && (
        <Section title="📈 Revenue Projections">
          <Bar data={revData} options={{ plugins: { legend: { display: false } }, scales: { x: { ticks: { color: '#64748b' }, grid: { color: '#f1f5f9' } }, y: { ticks: { color: '#64748b' }, grid: { color: '#f1f5f9' } } } }} />
        </Section>
      )}
      <Section title="💰 Financial Summary">
        <KV data={outputs.finance} skip={['cost_breakdown', 'revenue_projections', 'unit_economics', 'funding_options']} />
        {outputs.finance?.unit_economics && (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>UNIT ECONOMICS</div>
            <KV data={outputs.finance.unit_economics} />
          </div>
        )}
      </Section>
      <Section title="👥 Team Structure">
        <KV data={outputs.hr?.team_structure} />
        <div style={{ marginTop: 12 }}><List items={outputs.hr?.immediate_hires} /></div>
      </Section>
      <Section title="🤝 Key Partnerships">
        <List items={outputs.partnerships?.key_partners} />
      </Section>
    </div>
  )
}

function MarketingTab({ outputs }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Section title="🚀 Go-To-Market Strategy">
        <p style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 12 }}>{outputs.marketing?.gtm_strategy}</p>
        {outputs.marketing?.channels && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8 }}>
            {Object.entries(outputs.marketing.channels).map(([k, v]) => (
              <div key={k} style={{ background: 'var(--accent-light)', borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent)' }}>{v}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{k.replace(/_/g, ' ')}</div>
              </div>
            ))}
          </div>
        )}
      </Section>
      <Section title="🎯 First 1000 Users Strategy">
        <List items={outputs.customer_acquisition?.first_1000_users} />
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>VIRAL LOOPS</div>
          <List items={outputs.customer_acquisition?.viral_loops} />
        </div>
      </Section>
      <Section title="🌐 SEO & Content Plan">
        <div style={{ marginBottom: 12 }}><List items={outputs.seo_content?.primary_keywords?.map(k => `🔑 ${k}`)} /></div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>BLOG TOPICS</div>
        <List items={outputs.seo_content?.blog_topics} />
      </Section>
      <Section title="📱 Social Media Strategy">
        {outputs.social_media?.platforms && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10, marginBottom: 12 }}>
            {Object.entries(outputs.social_media.platforms).map(([k, v]) => (
              <div key={k} style={{ background: 'var(--bg3)', borderRadius: 8, padding: 12 }}>
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 3 }}>{k}</div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{v}</div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  )
}

function ValidationTab({ outputs }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Section title="🛡️ Risk Assessment">
        {outputs.risk_assessment?.risks?.map((r, i) => (
          <div key={i} style={{ display: 'flex', gap: 14, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{r.name}</div>
              {r.mitigation && <div style={{ fontSize: 12, color: 'var(--muted)' }}>Mitigation: {r.mitigation}</div>}
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start', flexShrink: 0 }}>
              {r.severity && <Badge color={r.severity > 7 ? 'danger' : r.severity > 4 ? 'warning' : 'success'}>Severity {r.severity}/10</Badge>}
              {r.probability && <Badge color="gray">Prob {r.probability}/10</Badge>}
            </div>
          </div>
        ))}
      </Section>
      <Section title="💼 Investor Relations">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10, marginBottom: 12 }}>
          {[['VC Readiness', `${outputs.investor_relations?.vc_readiness_score}%`, 'var(--accent)'], ['Funding Ask', outputs.investor_relations?.funding_ask, 'var(--success)'], ['Valuation', outputs.investor_relations?.valuation_estimate, 'var(--info)']].map(([l, v, c]) => v && (
            <div key={l} style={{ background: 'var(--bg3)', borderRadius: 8, padding: 12, textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: 16, color: c }}>{v}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8, fontWeight: 600 }}>TARGET INVESTORS</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {outputs.investor_relations?.target_investors?.map(inv => (
            <Badge key={inv} color="accent">{inv}</Badge>
          ))}
        </div>
      </Section>
      <Section title="🔄 Pivot Options">
        {outputs.pivot?.pivot_options?.map((p, i) => (
          <div key={i} style={{ background: 'var(--bg3)', borderRadius: 10, padding: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <strong style={{ fontSize: 14 }}>{p.name}</strong>
              <Badge color={p.effort === 'Low' ? 'success' : p.effort === 'High' ? 'danger' : 'warning'}>{p.effort} effort</Badge>
            </div>
            <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 4 }}>{p.description}</p>
            {p.why_it_works && <p style={{ fontSize: 12, color: 'var(--muted)' }}>Why: {p.why_it_works}</p>}
          </div>
        ))}
      </Section>
    </div>
  )
}

function AgentsTab({ outputs }) {
  return (
    <div>
      <p style={{ color: 'var(--muted)', marginBottom: 20, fontSize: 14 }}>All 21 agents have analyzed your idea. Click any agent to see their output.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 }}>
        {DEMO_AGENTS.map(agent => {
          const out = outputs[agent.key]
          const hasData = !!out
          return (
            <div key={agent.key} style={{ background: '#fff', border: `1.5px solid ${hasData ? agent.color + '40' : 'var(--border)'}`, borderRadius: 'var(--radius)', padding: 16, transition: 'all 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = agent.color}
              onMouseLeave={e => e.currentTarget.style.borderColor = hasData ? agent.color + '40' : 'var(--border)'}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: agent.color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                  {agent.icon}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{agent.name}</div>
                  <PhaseTag phase={agent.phase} />
                </div>
                {hasData && <span style={{ marginLeft: 'auto', fontSize: 18 }}>✅</span>}
              </div>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>{agent.desc}</p>
              {hasData && (
                <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '8px 12px', fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>
                  {Object.entries(out).slice(0, 2).map(([k, v]) => typeof v === 'string' || typeof v === 'number' ? (
                    <div key={k}><strong>{k.replace(/_/g, ' ')}:</strong> {String(v).slice(0, 60)}{String(v).length > 60 ? '...' : ''}</div>
                  ) : null)}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ReportTab({ project, outputs, score, id }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button onClick={() => window.print()} className="btn btn-secondary">🖨️ Print PDF</button>
        <Link to={`/projects/${id}/debate`}><button className="btn btn-secondary">⚔️ View Debates</button></Link>
      </div>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ marginBottom: 4 }}>{project.idea_title}</h2>
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>{project.industry} · {project.target_market}</p>
          </div>
          <div style={{ textAlign: 'center', background: score > 70 ? 'var(--success-light)' : 'var(--warning-light)', border: `2px solid ${score > 70 ? 'var(--success)' : 'var(--warning)'}`, borderRadius: 12, padding: '12px 20px' }}>
            <div style={{ fontSize: 32, fontWeight: 800, fontFamily: 'var(--font-head)', color: score > 70 ? 'var(--success)' : 'var(--warning)' }}>{score}%</div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>Success Score</div>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12, marginBottom: 16 }}>
          {[['Budget', outputs.finance?.total_budget], ['Break-even', `Month ${outputs.finance?.break_even_month}`], ['Dev Timeline', `${outputs.engineering?.timeline_weeks} weeks`], ['Funding Ask', outputs.investor_relations?.funding_ask]].map(([k, v]) => v && (
            <div key={k}><div style={{ fontSize: 12, color: 'var(--muted)' }}>{k}</div><div style={{ fontWeight: 600, marginTop: 2 }}>{v}</div></div>
          ))}
        </div>
        <div style={{ background: 'var(--bg3)', borderRadius: 10, padding: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 6 }}>AI Recommendation</div>
          <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.7 }}>{outputs.analytics?.final_recommendation}</p>
        </div>
      </Card>
    </div>
  )
}
