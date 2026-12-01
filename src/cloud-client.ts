export interface CloudClientOptions {
  apiKey?: string
  apiUrl?: string
  timeoutMs?: number
}

export async function callRistriaCloud(
  route: string,
  payload: Record<string, unknown>,
  options: CloudClientOptions = {},
): Promise<{ ok: boolean; status: number; data: unknown }> {
  const apiKey = (options.apiKey ?? (process.env.RISTRIA_API_KEY || process.env.STRATA_API_KEY || '')).trim()
  const apiUrl = (
    options.apiUrl ??
    (process.env.RISTRIA_API_URL ||
      process.env.STRATA_API_URL ||
      'https://api.ristria.com')
  )
    .trim()
    .replace(/\/$/, '')

  if (!apiKey && !route.startsWith('/v1/cost-estimate')) {
    return {
      ok: false,
      status: 401,
      data: {
        error: 'MISSING_RISTRIA_API_KEY',
        message: 'Set RISTRIA_API_KEY in your environment. Sign up at https://ristria.com/sign-up and create a key at https://app.ristria.com/keys (Free plan: 1,500 credits a month, unlocked by a card check with no charge).',
      },
    }
  }

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'User-Agent': 'ristria-cli/2.0.0',
    }
    if (apiKey) {
      headers['Authorization'] = `Bearer ${apiKey}`
    }
    const res = await fetch(`${apiUrl}${route}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      // Research and crawl can take up to a minute on the Free plan (it waits for a search IP).
      signal: AbortSignal.timeout(options.timeoutMs ?? 90_000),
    })
    const data = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
    return { ok: res.ok, status: res.status, data }
  } catch (err) {
    return {
      ok: false,
      status: 503,
      data: {
        error: 'NETWORK_ERROR',
        message: err instanceof Error ? err.message : String(err),
      },
    }
  }
}
