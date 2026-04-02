import {
  marketResearchAgent, customerPsychologyAgent, competitorScannerAgent,
  productManagerAgent, engineeringAgent, uiuxAgent, legalAgent,
  financeAgent, hrAgent, partnershipsAgent, supplyChainAgent,
  marketingAgent, customerAcquisitionAgent, seoContentAgent, socialMediaAgent,
  riskAssessmentAgent, qaAgent, investorRelationsAgent, expansionAgent,
  pivotAgent, analyticsAgent
} from '../agents/agents.js'
import { supabase } from '../supabase/client.js'

const PHASES = [
  {
    name: 'Phase 1 — Research',
    agents: [
      { key: 'market_research', name: 'Market Research', fn: marketResearchAgent },
      { key: 'customer_psychology', name: 'Customer Psychology', fn: customerPsychologyAgent },
      { key: 'competitor_scanner', name: 'Competitor Scanner', fn: competitorScannerAgent },
    ]
  },
  {
    name: 'Phase 2 — Planning',
    agents: [
      { key: 'product_manager', name: 'Product Manager', fn: productManagerAgent },
      { key: 'engineering', name: 'Engineering', fn: engineeringAgent },
      { key: 'uiux', name: 'UI/UX Design', fn: uiuxAgent },
      { key: 'legal', name: 'Legal & Compliance', fn: legalAgent },
    ]
  },
  {
    name: 'Phase 3 — Business',
    agents: [
      { key: 'finance', name: 'Finance', fn: financeAgent },
      { key: 'hr', name: 'HR & Hiring', fn: hrAgent },
      { key: 'partnerships', name: 'Partnerships', fn: partnershipsAgent },
      { key: 'supply_chain', name: 'Supply Chain', fn: supplyChainAgent },
    ]
  },
  {
    name: 'Phase 4 — Go To Market',
    agents: [
      { key: 'marketing', name: 'Marketing', fn: marketingAgent },
      { key: 'customer_acquisition', name: 'Customer Acquisition', fn: customerAcquisitionAgent },
      { key: 'seo_content', name: 'SEO & Content', fn: seoContentAgent },
      { key: 'social_media', name: 'Social Media', fn: socialMediaAgent },
    ]
  },
  {
    name: 'Phase 5 — Validation',
    agents: [
      { key: 'risk_assessment', name: 'Risk Assessment', fn: riskAssessmentAgent },
      { key: 'qa', name: 'QA & Testing', fn: qaAgent },
      { key: 'investor_relations', name: 'Investor Relations', fn: investorRelationsAgent },
      { key: 'expansion', name: 'Expansion Strategy', fn: expansionAgent },
      { key: 'pivot', name: 'Pivot Strategist', fn: pivotAgent },
    ]
  },
  {
    name: 'Phase 6 — Final Score',
    agents: [
      { key: 'analytics', name: 'Analytics & Score', fn: analyticsAgent },
    ]
  }
]

export async function runOrchestrator({ projectId, context, onProgress }) {
  const allOutputs = {}

  for (const phase of PHASES) {
    onProgress?.({ type: 'phase_start', phase: phase.name })

    for (const agent of phase.agents) {
      try {
        onProgress?.({ type: 'agent_start', agent: agent.name })

        const output = await agent.fn(context, allOutputs)
        allOutputs[agent.key] = output

        // Save to database
        await supabase.from('agent_outputs').upsert({
          project_id: projectId,
          agent_name: agent.key,
          agent_display_name: agent.name,
          phase: phase.name,
          output_json: output,
          created_at: new Date().toISOString()
        }, { onConflict: 'project_id,agent_name' })

        onProgress?.({ type: 'agent_done', agent: agent.name, output })
      } catch (err) {
        console.error(`Agent ${agent.name} failed:`, err.message)
        allOutputs[agent.key] = { error: err.message }
        onProgress?.({ type: 'agent_done', agent: agent.name, output: { error: err.message } })
      }
    }
  }

  // Update project score
  const finalScore = allOutputs.analytics?.success_probability || allOutputs.analytics?.overall_score || 0
  await supabase.from('projects').update({
    status: 'completed',
    score: finalScore
  }).eq('id', projectId)

  // Auto-add to public feed if score > 50
  if (finalScore > 50) {
    const { data: existing } = await supabase.from('idea_feed').select('id').eq('project_id', projectId).single()
    if (!existing) {
      await supabase.from('idea_feed').insert({
        project_id: projectId,
        likes: 0,
        comments_count: 0,
        is_featured: finalScore > 75,
        created_at: new Date().toISOString()
      })
    }
  }

  return allOutputs
}
