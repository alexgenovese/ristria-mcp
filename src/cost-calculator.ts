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

  // Three other providers, list prices checked on 2026-10-14 (provider B on 2026-10-19).
  // Provider A: 2 credits per search with highlights, 1 per 5 extracts, 4 (mini) or 15 (pro) per research; 1,000 free, then $0.008 a credit.
  const aCredits =
    searches * 2 +
    (extracts > 0 ? Math.ceil(extracts / 5) : 0) +
    researchSessions * (depth === 'pro' ? 15 : 4)
  const aCost = aCredits <= 1_000 ? 0 : roundTwo(aCredits * 0.008)

  // Provider B: $4 or $7 per 1k searches (two search types, highlights included), $1 per 1k pages, $12 / $15 per 1k research.
  const bExtras = (extracts / 1000) * 1 + (researchSessions / 1000) * (depth === 'pro' ? 15 : 12)
  const bCostLow = roundTwo((searches / 1000) * 4 + bExtras)
  const bCostHigh = roundTwo((searches / 1000) * 7 + bExtras)

  // Provider C: monthly plans by credits (2 per search, 1 per extract, 6 or 10 per research).
  const cCredits = searches * 2 + extracts * 1 + researchSessions * (depth === 'pro' ? 10 : 6)
  let cCost = 0
  if (cCredits <= 1_000) cCost = 0
  else if (cCredits <= 5_000) cCost = 19
  else if (cCredits <= 100_000) cCost = 99
  else if (cCredits <= 500_000) cCost = 399
  else cCost = 749

  const othersCosts = [aCost, bCostLow, bCostHigh, cCost]

  return {
    ristria: { plan: ristriaPlan, monthlyCostUsd: ristriaCost, creditsRequired: ristriaCredits, creditPacks5k: ristriaPacks },
    others: {
      providers: 3,
      monthlyCostUsdMin: Math.min(...othersCosts),
      monthlyCostUsdMax: Math.max(...othersCosts),
      pricesCheckedAt: '2026-10-19',
    },
    // Ristria prices of 2026-11-30.
    verifiedAt: '2026-11-30',
  }
}
