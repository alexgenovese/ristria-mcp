#!/usr/bin/env node

import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { callStrataCloud } from './cloud-client.js'
import { compareProviderCosts } from './cost-calculator.js'

function parseArgs(argv: string[]): {
  command: string
  positional: string[]
  flags: Record<string, string | boolean>
} {
  const command = (argv[0] || '').trim().toLowerCase()
  const positional: string[] = []
  const flags: Record<string, string | boolean> = {}

  for (let i = 1; i < argv.length; i++) {
    const arg = argv[i]
    if (arg.startsWith('--')) {
      const raw = arg.slice(2)
      const eqIdx = raw.indexOf('=')
      if (eqIdx >= 0) {
        flags[raw.slice(0, eqIdx)] = raw.slice(eqIdx + 1)
      } else {
        const next = argv[i + 1]
        if (next !== undefined && !next.startsWith('--')) {
          flags[raw] = next
          i++
        } else {
          flags[raw] = true
        }
      }
    } else {
      positional.push(arg)
    }
  }
  return { command, positional, flags }
}

export async function runStrataCli(
  argv: string[],
  env: Record<string, string | undefined> = process.env,
): Promise<{ exitCode: number; data: unknown }> {
  const { command, positional, flags } = parseArgs(argv)
  const apiKey = env.STRATA_API_KEY
  const apiUrl = env.STRATA_API_URL || 'https://api.strata.sh'

  if (command === 'cost') {
    const data = compareProviderCosts({
      monthlySearchesWithHighlights: Number(flags.searches) || 0,
      monthlyUrlExtracts: Number(flags.extracts) || 0,
      monthlyResearchSessions: Number(flags.research) || 0,
      researchDepth: flags.depth === 'pro' ? 'pro' : 'mini',
    })
    return { exitCode: 0, data }
  }

  const target = positional.join(' ').trim()
  if (!target) {
    return {
      exitCode: 1,
      data: { error: 'MISSING_ARGUMENT', command },
    }
  }

  const routeMap: Record<string, string> = {
    search: '/v1/search',
    extract: '/v1/extract',
    map: '/v1/map',
    similar: '/v1/similar',
    scientific: '/v1/scientific',
  }
  const route = routeMap[command]
  if (!route) {
    return {
      exitCode: 1,
      data: { error: 'UNKNOWN_COMMAND', command },
    }
  }

  const payload =
    command === 'search' || command === 'scientific'
      ? {
          query: target,
          limit: Number(flags.limit) || 5,
          category: typeof flags.category === 'string' ? flags.category : undefined,
          max_tokens: Number(flags['max-tokens']) || undefined,
          include_highlights: Boolean(flags.highlights),
        }
      : {
          url: target,
          limit: Number(flags.limit) || undefined,
          max_chars: Number(flags['max-chars']) || undefined,
        }

  const res = await callStrataCloud(route, payload, { apiKey, apiUrl })
  return {
    exitCode: res.ok ? 0 : 1,
    data: res.data,
  }
}

const isMainModule =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href

if (isMainModule) {
  runStrataCli(process.argv.slice(2)).then(res => {
    const out = JSON.stringify(res.data, null, 2)
    if (res.exitCode === 0) {
      process.stdout.write(`${out}\n`)
    } else {
      process.stderr.write(`${out}\n`)
    }
    process.exitCode = res.exitCode
  })
}
