export interface WorkloadEstimateInput {
  monthlySearchesWithHighlights: number
  monthlyUrlExtracts: number
  monthlyResearchSessions: number
  researchDepth?: 'mini' | 'pro'
}

function roundTwo(value: number): number {
  return Math.round(value * 100) / 100
}

export function compareProviderCosts(input: WorkloadEstimateInput) {
  const searches = Math.max(0, Number(input.monthlySearchesWithHighlights) || 0)
  const extracts = Math.max(0, Number(input.monthlyUrlExtracts) || 0)
  const researchSessions = Math.max(0, Number(input.monthlyResearchSessions) || 0)
  const depth = input.researchDepth === 'pro' ? 'pro' : 'mini'

  const ristriaCredits =
    searches * 1 + extracts * 1 + researchSessions * (depth === 'pro' ? 5 : 3)
  // Price list of 2026-11-30 (engine docs/reference/credits.md, GET /v1/plans): Free 1,500 credits, Starter $29 / 8,000,
  // Team $75 / 20,000, Scale $225 / 60,000. No overage: beyond Scale, credit packs of 5,000 credits for $30 ($6 per 1k).
  let ristriaPlan: 'Free' | 'Starter' | 'Team' | 'Scale' = 'Free'
  let ristriaCost = 0
  let ristriaPacks = 0
  if (ristriaCredits <= 1_500) {
    ristriaPlan = 'Free'
    ristriaCost = 0
  } else if (ristriaCredits <= 8_000) {
    ristriaPlan = 'Starter'
    ristriaCost = 29
  } else if (ristriaCredits <= 20_000) {
    ristriaPlan = 'Team'
    ristriaCost = 75
  } else if (ristriaCredits <= 60_000) {
    ristriaPlan = 'Scale'
    ristriaCost = 225
  } else {
    ristriaPlan = 'Scale'
    ristriaPacks = Math.ceil((ristriaCredits - 60_000) / 5_000)
    ristriaCost = roundTwo(225 + ristriaPacks * 30)
  }

  const tavilyCredits =
    searches * 2 +
    (extracts > 0 ? Math.ceil(extracts / 5) : 0) +
    researchSessions * (depth === 'pro' ? 15 : 4)
  const tavilyCost = tavilyCredits <= 1_000 ? 0 : roundTwo(tavilyCredits * 0.008)

  // Exa 3.0 (2026-10-19): Lite $4 and Auto $7 per 1k searches, highlights
  // included in both; contents $1 per 1k pages; deep research $12 / $15 per 1k.
  const exaExtras = (extracts / 1000) * 1 + (researchSessions / 1000) * (depth === 'pro' ? 15 : 12)
  const exaCost = roundTwo((searches / 1000) * 4 + exaExtras)
  const exaAutoCost = roundTwo((searches / 1000) * 7 + exaExtras)

  const firecrawlCredits =
    searches * 2 + extracts * 1 + researchSessions * (depth === 'pro' ? 10 : 6)
  let firecrawlPlan = 'Free'
  let firecrawlCost = 0
  if (firecrawlCredits <= 1_000) {
    firecrawlPlan = 'Free'
    firecrawlCost = 0
  } else if (firecrawlCredits <= 5_000) {
    firecrawlPlan = 'Hobby'
    firecrawlCost = 19
  } else if (firecrawlCredits <= 100_000) {
    firecrawlPlan = 'Standard'
    firecrawlCost = 99
  } else if (firecrawlCredits <= 500_000) {
    firecrawlPlan = 'Growth'
    firecrawlCost = 399
  } else {
    firecrawlPlan = 'Scale'
    firecrawlCost = 749
  }

  const savingsVsTavilyPct =
    tavilyCost > 0
      ? Math.round(((tavilyCost - ristriaCost) / tavilyCost) * 1000) / 10
      : 0

  return {
    ristria: { plan: ristriaPlan, monthlyCostUsd: ristriaCost, creditsRequired: ristriaCredits, creditPacks5k: ristriaPacks },
    tavily: { monthlyCostUsd: tavilyCost, creditsRequired: tavilyCredits },
    exa: { monthlyCostUsd: exaCost, autoMonthlyCostUsd: exaAutoCost },
    firecrawl: {
      plan: firecrawlPlan,
      monthlyCostUsd: firecrawlCost,
      creditsRequired: firecrawlCredits,
    },
    savingsVsTavilyPct,
    // Ristria prices of 2026-11-30; the other providers' list prices as checked on 2026-10-14 (Exa on 2026-10-19).
    verifiedAt: '2026-11-30',
  }
}
