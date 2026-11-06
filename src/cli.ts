#!/usr/bin/env node

import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { callRistriaCloud } from './cloud-client.js'
import { compareProviderCosts } from './cost-calculator.js'

export const HELP_TEXT = `ristria: web search, extraction and site mapping from the terminal (Ristria cloud API)

Usage:
  ristria <command> <query or url> [flags]

Commands:
  search <query>       Web search with ranked passages (1 credit)
                       --limit N  --max-tokens N  --highlights
                       --category general|news|research_paper|github|pdf|company
  research <topic>     Several searches fused into cited sources and passages
                       (3 credits, 5 with --depth pro)  --depth mini|pro  --max-sources N
  scientific <query>   Academic papers and datasets (1 credit)  --limit N
  extract <url>        Clean Markdown from HTML, PDF or llms.txt (1 credit)  --max-chars N
  map <url>            Discover the URLs of a site (1 credit)  --limit N
  crawl <url>          Map a site and extract its pages (5 credits)  --limit N
  similar <url>        Pages similar to a URL (1 credit)  --limit N
  cost                 Compare monthly costs with other providers, offline (free)
                       --searches N  --extracts N  --research N  --depth mini|pro
  help                 Show this help (also --help, -h)

Environment:
  RISTRIA_API_KEY      API key from https://app.ristria.com/keys
                       (sign up at https://ristria.com/sign-up; Free: 2,500 credits a month)
  RISTRIA_API_URL      API base URL (default https://api.ristria.com)

Results are JSON on stdout; errors are JSON on stderr with exit code 1.

MCP server: "npx -y @ristria/mcp" runs Ristria as a local stdio MCP server that forwards to
https://api.ristria.com/mcp. Clients that support remote servers can use that URL directly.
Setup for Claude Code, Codex, OpenCode, Cursor, Windsurf and others:
https://github.com/alexgenovese/ristria-mcp#1-how-to-connect-ristria-to-every-supported-ai-agent
`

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

export async function runRistriaCli(
  argv: string[],
  env: Record<string, string | undefined> = process.env,
): Promise<{ exitCode: number; data: unknown; text?: string }> {
  const { command, positional, flags } = parseArgs(argv)
  if (!command || command === 'help' || command === '--help' || command === '-h') {
    return { exitCode: 0, data: null, text: HELP_TEXT }
  }
  const apiKey = env.RISTRIA_API_KEY || env.STRATA_API_KEY
  const apiUrl = env.RISTRIA_API_URL || env.STRATA_API_URL || 'https://api.ristria.com'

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
      data: { error: 'MISSING_ARGUMENT', command, hint: 'Run "ristria help" for usage.' },
    }
  }

  const routeMap: Record<string, string> = {
    search: '/v1/search',
    extract: '/v1/extract',
    map: '/v1/map',
    similar: '/v1/similar',
    scientific: '/v1/scientific',
    research: '/v1/research',
    crawl: '/v1/crawl',
  }
  const route = routeMap[command]
  if (!route) {
    return {
      exitCode: 1,
      data: { error: 'UNKNOWN_COMMAND', command, hint: 'Run "ristria help" for the list of commands.' },
    }
  }

  const payload =
    command === 'research'
      ? {
          input: target,
          depth: flags.depth === 'pro' ? 'pro' : 'mini',
          max_sources: Number(flags['max-sources']) || undefined,
        }
      : command === 'search' || command === 'scientific'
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

  const res = await callRistriaCloud(route, payload, { apiKey, apiUrl })
  return {
    exitCode: res.ok ? 0 : 1,
    data: res.data,
  }
}

// Resolve symlinks so the guard also matches when invoked through an npm bin link (e.g. `npx -p @ristria/mcp ristria`).
function resolveEntry(entry: string): string {
  try {
    return fs.realpathSync(entry)
  } catch {
    return path.resolve(entry)
  }
}

const isMainModule =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(resolveEntry(process.argv[1])).href

if (isMainModule) {
  runRistriaCli(process.argv.slice(2)).then(res => {
    if (res.text) {
      process.stdout.write(res.text)
      process.exitCode = res.exitCode
      return
    }
    const out = JSON.stringify(res.data, null, 2)
    if (res.exitCode === 0) {
      process.stdout.write(`${out}\n`)
    } else {
      process.stderr.write(`${out}\n`)
    }
    process.exitCode = res.exitCode
  })
}
