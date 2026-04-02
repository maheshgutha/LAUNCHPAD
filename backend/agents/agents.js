import { runAgent } from './baseAgent.js'

export const marketResearchAgent = (ctx, prev) => runAgent({
  role: 'Senior Market Research Analyst',
  goal: 'Analyze market size, trends, competitors, and opportunities for the product idea',
  context: ctx, previousOutputs: prev
})

export const customerPsychologyAgent = (ctx, prev) => runAgent({
  role: 'Customer Psychology & Behavioral Analyst',
  goal: 'Identify target customer personas, pain points, emotional triggers, and buying behavior. Return: { personas, pain_points, emotional_triggers, buying_journey, key_motivations }',
  context: ctx, previousOutputs: prev
})

export const competitorScannerAgent = (ctx, prev) => runAgent({
  role: 'Competitive Intelligence Specialist',
  goal: 'Identify top 5 real competitors, their strengths/weaknesses, pricing, and gaps your product can fill. Return: { competitors: [{name, strengths, weaknesses, pricing, market_share}], gaps, your_advantage }',
  context: ctx, previousOutputs: prev
})

export const productManagerAgent = (ctx, prev) => runAgent({
  role: 'Senior Product Manager (ex-Google, ex-Swiggy)',
  goal: 'Define MVP features, product roadmap, user stories, and success metrics. Return: { mvp_features, roadmap: {phase1,phase2,phase3}, user_stories, success_metrics, launch_strategy }',
  context: ctx, previousOutputs: prev
})

export const engineeringAgent = (ctx, prev) => runAgent({
  role: 'Senior Technical Lead & Software Architect',
  goal: 'Define tech stack, architecture, development timeline, team requirements, and technical risks. Return: { tech_stack, architecture, timeline_weeks, team_size, risks, mvp_timeline }',
  context: ctx, previousOutputs: prev
})

export const uiuxAgent = (ctx, prev) => runAgent({
  role: 'Senior UI/UX Designer',
  goal: 'Define user flows, design principles, key screens, and UX recommendations. Return: { user_flows, design_principles, key_screens, ux_recommendations, accessibility_notes }',
  context: ctx, previousOutputs: prev
})

export const legalAgent = (ctx, prev) => runAgent({
  role: 'Startup Legal Advisor & Compliance Specialist',
  goal: 'Identify licenses needed, legal risks, compliance requirements, and regulatory considerations. Return: { licenses_needed, legal_risks, compliance_checklist, regulations, data_privacy_requirements }',
  context: ctx, previousOutputs: prev
})

export const financeAgent = (ctx, prev) => runAgent({
  role: 'CFO & Financial Analyst for Startups',
  goal: 'Create detailed budget, cost breakdown, revenue projections, break-even analysis, and funding recommendations. Return: { total_budget, cost_breakdown, revenue_projections: {month3,month6,month12}, break_even_month, funding_options }',
  context: ctx, previousOutputs: prev
})

export const hrAgent = (ctx, prev) => runAgent({
  role: 'HR Director & Talent Acquisition Specialist',
  goal: 'Define team structure, hiring plan, salary ranges, and culture recommendations. Return: { team_structure, immediate_hires, salary_ranges, culture_values, hiring_timeline }',
  context: ctx, previousOutputs: prev
})

export const partnershipsAgent = (ctx, prev) => runAgent({
  role: 'Business Development & Partnerships Director',
  goal: 'Identify strategic partnership opportunities, how to approach them, and deal structures. Return: { key_partners, approach_strategy, deal_structures, partnership_benefits, timeline }',
  context: ctx, previousOutputs: prev
})

export const supplyChainAgent = (ctx, prev) => runAgent({
  role: 'Supply Chain & Operations Manager',
  goal: 'Define vendor strategy, logistics, inventory management, and operational requirements. Return: { vendors, logistics_plan, inventory_strategy, operational_costs, scalability_plan }',
  context: ctx, previousOutputs: prev
})

export const marketingAgent = (ctx, prev) => runAgent({
  role: 'Chief Marketing Officer (CMO)',
  goal: 'Create go-to-market strategy, campaign plan, channel mix, and brand positioning. Return: { gtm_strategy, channels, campaigns, brand_positioning, budget_allocation, launch_timeline }',
  context: ctx, previousOutputs: prev
})

export const customerAcquisitionAgent = (ctx, prev) => runAgent({
  role: 'Growth Hacker & Customer Acquisition Specialist',
  goal: 'Define strategy to get first 1000 users, viral loops, referral programs, and growth metrics. Return: { first_100_users, first_1000_users, viral_loops, referral_program, growth_metrics, cac_estimate }',
  context: ctx, previousOutputs: prev
})

export const seoContentAgent = (ctx, prev) => runAgent({
  role: 'SEO Strategist & Content Marketing Lead',
  goal: 'Create SEO strategy, content calendar, keyword targets, and content types. Return: { primary_keywords, content_calendar, blog_topics, seo_strategy, backlink_plan, estimated_traffic }',
  context: ctx, previousOutputs: prev
})

export const socialMediaAgent = (ctx, prev) => runAgent({
  role: 'Social Media Director & Community Manager',
  goal: 'Define platform strategy, content types, posting schedule, and community building plan. Return: { platforms, content_strategy, posting_schedule, community_plan, influencer_strategy, kpis }',
  context: ctx, previousOutputs: prev
})

export const riskAssessmentAgent = (ctx, prev) => runAgent({
  role: 'Risk Manager & Business Continuity Specialist',
  goal: 'Identify all business risks, rate by severity and probability, and provide mitigation strategies. Return: { risks: [{name, severity, probability, mitigation}], overall_risk_score, critical_risks, contingency_plans }',
  context: ctx, previousOutputs: prev
})

export const qaAgent = (ctx, prev) => runAgent({
  role: 'QA Lead & Testing Strategist',
  goal: 'Define testing strategy, critical bug risk areas, launch readiness checklist, and quality standards. Return: { testing_strategy, critical_areas, launch_readiness_checklist, quality_standards, testing_timeline }',
  context: ctx, previousOutputs: prev
})

export const investorRelationsAgent = (ctx, prev) => runAgent({
  role: 'Venture Capital Advisor & Investor Relations Expert',
  goal: 'Rate VC readiness, identify right investors, pitch improvements needed, and funding strategy. Return: { vc_readiness_score, target_investors, pitch_improvements, funding_ask, valuation_estimate, key_metrics_for_investors }',
  context: ctx, previousOutputs: prev
})

export const expansionAgent = (ctx, prev) => runAgent({
  role: 'Global Expansion Strategy Consultant',
  goal: 'Identify expansion markets, timing, localization needs, and international strategy. Return: { primary_market, expansion_markets: [{city, country, timing, why}], localization_needs, international_risks, expansion_budget }',
  context: ctx, previousOutputs: prev
})

export const pivotAgent = (ctx, prev) => runAgent({
  role: 'Business Model Innovation & Pivot Strategist',
  goal: 'Analyze the core idea and suggest 3 alternative business model pivots if the primary fails. Return: { primary_model_weakness, pivot_options: [{name, description, why_it_works, effort}], recommended_pivot, pivot_triggers }',
  context: ctx, previousOutputs: prev
})

export const analyticsAgent = (ctx, prev) => runAgent({
  role: 'Chief Analytics Officer & Data Scientist',
  goal: 'Synthesize ALL previous agent outputs to give a final success score, KPIs, and comprehensive recommendation. Return: { success_probability, overall_score, strengths, weaknesses, kpis, final_recommendation, launch_readiness }',
  context: ctx, previousOutputs: prev
})
