import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Navbar, Card, Button, Badge } from '../components/UI'
import { DEMO_BATTLES } from '../data/demoData'
import toast from 'react-hot-toast'

export default function BattleArena() {
  const { user } = useAuth()
  const [battles, setBattles] = useState(DEMO_BATTLES)
  const [votedIds, setVotedIds] = useState([])

  useEffect(() => {
    supabase.from('battle_arena')
      .select('*, project_a:projects!project_a_id(idea_title, score, industry, users(full_name)), project_b:projects!project_b_id(idea_title, score, industry, users(full_name))')
      .order('created_at', { ascending: false }).limit(10)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const real = data.map(b => ({
            id: b.id,
            projectA: b.project_a?.idea_title || 'Idea A',
            projectB: b.project_b?.idea_title || 'Idea B',
            votesA: b.votes_a || 0,
            votesB: b.votes_b || 0,
            industry: `${b.project_a?.industry || ''} vs ${b.project_b?.industry || ''}`,
            live: new Date(b.ends_at) > new Date()
          }))
          setBattles([...real, ...DEMO_BATTLES])
        }
      })
  }, [])

  const vote = async (battleId, side) => {
    if (!user) return toast.error('Login to vote')
    if (votedIds.includes(battleId)) return toast('Already voted!', { icon: '✅' })
    setVotedIds(prev => [...prev, battleId])
    setBattles(prev => prev.map(b => {
      if (b.id !== battleId) return b
      return side === 'a' ? { ...b, votesA: (b.votesA || 0) + 1 } : { ...b, votesB: (b.votesB || 0) + 1 }
    }))
    toast.success('Vote cast! 🗳️')

    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        await fetch(`/api/battle/${battleId}/vote`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session.access_token}` }, body: JSON.stringify({ side }) })
      }
    } catch {}
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />
      <main style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 style={{ fontSize: '2.2rem', marginBottom: 8 }}>⚔️ Startup Battle Arena</h1>
          <p style={{ color: 'var(--muted)', fontSize: 16 }}>Two startup ideas. One community vote. The best idea wins.</p>
          {!user && (
            <div style={{ marginTop: 16 }}>
              <Badge color="info">Login to vote on battles</Badge>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {battles.map(battle => {
            const totalVotes = (battle.votesA || 0) + (battle.votesB || 0)
            const pctA = totalVotes > 0 ? Math.round((battle.votesA || 0) / totalVotes * 100) : 50
            const pctB = 100 - pctA
            const hasVoted = votedIds.includes(battle.id)
            const leaderA = pctA > pctB
            const tied = pctA === pctB

            return (
              <Card key={battle.id} style={{ overflow: 'hidden' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <Badge color={battle.live ? 'success' : 'gray'}>{battle.live ? '🔴 Live' : 'Ended'}</Badge>
                    {battle.industry && <span style={{ fontSize: 12, color: 'var(--muted)' }}>{battle.industry}</span>}
                  </div>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{totalVotes} votes cast</span>
                </div>

                {/* Battle cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 16, alignItems: 'center', marginBottom: 20 }}>
                  {/* Side A */}
                  <div style={{ background: (leaderA && !tied) ? 'var(--accent-light)' : 'var(--bg3)', border: `2px solid ${(leaderA && !tied) ? 'var(--accent)' : 'var(--border)'}`, borderRadius: 12, padding: 18, position: 'relative' }}>
                    {(leaderA && !tied) && <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: 'var(--accent)', color: '#fff', fontSize: 11, padding: '2px 10px', borderRadius: 10, fontWeight: 600 }}>Leading</div>}
                    <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', marginBottom: 6, textTransform: 'uppercase' }}>Idea A</div>
                    <h3 style={{ fontSize: 14, marginBottom: 10, lineHeight: 1.3 }}>{battle.projectA}</h3>
                    <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-head)', color: 'var(--accent)', marginBottom: 6 }}>{pctA}%</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>{battle.votesA || 0} votes</div>
                    {battle.live && !hasVoted && (
                      <button onClick={() => vote(battle.id, 'a')} style={{ width: '100%', padding: '9px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 600 }}>
                        Vote for this ↑
                      </button>
                    )}
                    {hasVoted && <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>✅ Your vote counted!</div>}
                  </div>

                  <div style={{ fontFamily: 'var(--font-head)', fontSize: 22, fontWeight: 800, color: 'var(--muted)', textAlign: 'center' }}>VS</div>

                  {/* Side B */}
                  <div style={{ background: (!leaderA && !tied) ? '#ecfeff' : 'var(--bg3)', border: `2px solid ${(!leaderA && !tied) ? '#0891b2' : 'var(--border)'}`, borderRadius: 12, padding: 18, position: 'relative' }}>
                    {(!leaderA && !tied) && <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: '#0891b2', color: '#fff', fontSize: 11, padding: '2px 10px', borderRadius: 10, fontWeight: 600 }}>Leading</div>}
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#0891b2', marginBottom: 6, textTransform: 'uppercase' }}>Idea B</div>
                    <h3 style={{ fontSize: 14, marginBottom: 10, lineHeight: 1.3 }}>{battle.projectB}</h3>
                    <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-head)', color: '#0891b2', marginBottom: 6 }}>{pctB}%</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 12 }}>{battle.votesB || 0} votes</div>
                    {battle.live && !hasVoted && (
                      <button onClick={() => vote(battle.id, 'b')} style={{ width: '100%', padding: '9px', background: '#0891b2', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 600 }}>
                        Vote for this ↑
                      </button>
                    )}
                    {hasVoted && <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>✅ Your vote counted!</div>}
                  </div>
                </div>

                {/* Vote bar */}
                <div style={{ height: 8, borderRadius: 6, overflow: 'hidden', background: 'var(--bg3)', display: 'flex' }}>
                  <div style={{ width: `${pctA}%`, background: 'var(--accent)', transition: 'width 0.5s ease' }} />
                  <div style={{ flex: 1, background: '#0891b2' }} />
                </div>
              </Card>
            )
          })}
        </div>
      </main>
    </div>
  )
}
