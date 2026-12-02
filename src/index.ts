#!/usr/bin/env node

// Ristria as a local stdio MCP server, for clients that cannot reach a remote server over HTTP.
//
// It is a bridge to the hosted server (https://api.ristria.com/mcp): tools/list and tools/call are forwarded as they
// are, so the tools, their names (search, extract, research…), parameters and descriptions are always those of the
// service. Nothing is defined here, nothing can drift. Clients that support remote servers can skip this package and
// connect to the hosted URL directly (README §1).

import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { Server } from '@modelcontextprotocol/sdk/server/index.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js'
import { CallToolRequestSchema, ErrorCode, ListToolsRequestSchema, McpError } from '@modelcontextprotocol/sdk/types.js'

export const VERSION = '2.0.1'

const SETUP_HINT =
  'Set RISTRIA_API_KEY to an API key: sign up at https://ristria.com/sign-up and create a key at https://app.ristria.com/keys (Free plan: 1,500 credits a month, unlocked by a card check with no charge).'

export interface ProxyOptions {
  apiKey?: string
  /** The hosted MCP endpoint. Default: RISTRIA_MCP_URL, else RISTRIA_API_URL + /mcp, else https://api.ristria.com/mcp. */
  url?: string
  /** The hosted server's instructions, given to the agent at initialize (startProxyServer reads them). */
  instructions?: string
  /** An upstream client already connected (startProxyServer), reused for every request. */
  client?: Client
}

export function hostedMcpUrl(env: Record<string, string | undefined> = process.env): string {
  if (env.RISTRIA_MCP_URL?.trim()) return env.RISTRIA_MCP_URL.trim()
  const api = (env.RISTRIA_API_URL || env.STRATA_API_URL || 'https://api.ristria.com').trim().replace(/\/+$/, '')
  return `${api}/mcp`
}

export function apiKeyFrom(env: Record<string, string | undefined> = process.env): string {
  return (env.RISTRIA_API_KEY || env.STRATA_API_KEY || '').trim()
}

/** The stdio-side MCP server: every tools request goes to the hosted server with the caller's key. */
export function createProxyServer(options: ProxyOptions = {}): Server {
  const apiKey = (options.apiKey ?? apiKeyFrom()).trim()
  const url = options.url ?? hostedMcpUrl()
  let upstream: Promise<Client> | null = options.client ? Promise.resolve(options.client) : null

  const connect = (): Promise<Client> => {
    if (!apiKey) return Promise.reject(new McpError(ErrorCode.InvalidRequest, SETUP_HINT))
    upstream ??= (async () => {
      const client = new Client({ name: 'ristria-mcp', version: VERSION })
      const transport = new StreamableHTTPClientTransport(new URL(url), {
        requestInit: { headers: { Authorization: `Bearer ${apiKey}`, 'User-Agent': `ristria-mcp/${VERSION}` } },
      })
      await client.connect(transport)
      return client
    })().catch(err => {
      // A failed connection is retried on the next request (network down, key fixed in the meantime).
      upstream = null
      throw err
    })
    return upstream
  }

  const server = new Server(
    { name: 'ristria', version: VERSION },
    { capabilities: { tools: {} }, ...(options.instructions ? { instructions: options.instructions } : {}) },
  )
  // When the agent goes away, so does the connection to the hosted server.
  server.onclose = () => {
    const pending = upstream
    upstream = null
    void pending?.then(client => client.close()).catch(() => {})
  }

  server.setRequestHandler(ListToolsRequestSchema, async request => {
    try {
      return await (await connect()).listTools(request.params)
    } catch (err) {
      throw err instanceof McpError ? err : new McpError(ErrorCode.InternalError, `Ristria is not reachable at ${url}: ${messageOf(err)}`)
    }
  })

  server.setRequestHandler(CallToolRequestSchema, async request => {
    try {
      return await (await connect()).callTool(request.params)
    } catch (err) {
      // A tool error the agent can read, instead of a broken transport.
      return { isError: true, content: [{ type: 'text' as const, text: `Error: ${messageOf(err)}` }] }
    }
  })

  return server
}

/**
 * Connects to the hosted server first, so the stdio server can hand the agent the hosted server's instructions (which
 * tool to pick, `intent` on every search) at initialize: they are sent only then. If the hosted server is not reachable
 * within the timeout, or there is no key, the server starts anyway without them and connects on the first request.
 */
export async function startProxyServer(options: ProxyOptions = {}, timeoutMs = 10_000): Promise<Server> {
  const apiKey = (options.apiKey ?? apiKeyFrom()).trim()
  const url = options.url ?? hostedMcpUrl()
  if (!apiKey) return createProxyServer({ ...options, apiKey, url })
  const client = new Client({ name: 'ristria-mcp', version: VERSION })
  const transport = new StreamableHTTPClientTransport(new URL(url), {
    requestInit: { headers: { Authorization: `Bearer ${apiKey}`, 'User-Agent': `ristria-mcp/${VERSION}` } },
  })
  let timer: NodeJS.Timeout | undefined
  try {
    await Promise.race([
      client.connect(transport),
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), timeoutMs) }),
    ])
  } catch {
    void client.close().catch(() => {})
    return createProxyServer({ ...options, apiKey, url })
  } finally {
    clearTimeout(timer)
  }
  return createProxyServer({ ...options, apiKey, url, client, instructions: client.getInstructions() })
}

function messageOf(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

function resolveEntry(entry: string): string {
  try {
    return fs.realpathSync(entry)
  } catch {
    return path.resolve(entry)
  }
}

const isMainModule = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(resolveEntry(process.argv[1])).href

if (isMainModule) {
  if (!apiKeyFrom()) process.stderr.write(`ristria-mcp: ${SETUP_HINT}\n`)
  startProxyServer()
    .then(server => server.connect(new StdioServerTransport()))
    .catch(err => {
      process.stderr.write(`ristria-mcp: ${messageOf(err)}\n`)
      process.exit(1)
    })
}
