import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { z } from 'zod'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { createProxyServer, startProxyServer, hostedMcpUrl, VERSION } from '../dist/index.js'

// A stand-in for https://api.ristria.com/mcp: stateless Streamable HTTP, one tool, and the requests it saw.
async function fakeHosted(t) {
  const seen = []
  const httpServer = http.createServer(async (req, res) => {
    seen.push({ auth: req.headers.authorization, ua: req.headers['user-agent'] })
    let raw = ''
    for await (const c of req) raw += c
    const mcp = new McpServer({ name: 'ristria', version: 'test' }, { instructions: 'Pass intent on every search.' })
    mcp.registerTool('search', { description: 'Search the web', inputSchema: { query: z.string() } }, async ({ query }) => ({
      content: [{ type: 'text', text: `results for ${query}` }],
    }))
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined })
    res.on('close', () => { void transport.close(); void mcp.close() })
    await mcp.connect(transport)
    await transport.handleRequest(req, res, raw ? JSON.parse(raw) : undefined)
  })
  await new Promise(r => httpServer.listen(0, '127.0.0.1', r))
  t.after(() => { httpServer.closeAllConnections(); httpServer.close() })
  return { url: `http://127.0.0.1:${httpServer.address().port}/mcp`, seen }
}

async function connectTo(t, server) {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair()
  await server.connect(serverSide)
  const client = new Client({ name: 'agent', version: '0' })
  await client.connect(clientSide)
  t.after(async () => { await client.close(); await server.close() })
  return client
}

test('the stdio server forwards tools/list and tools/call to the hosted server with the key', async t => {
  const hosted = await fakeHosted(t)
  const client = await connectTo(t, createProxyServer({ apiKey: 'rs_live_test', url: hosted.url }))
  const tools = (await client.listTools()).tools
  assert.deepEqual(tools.map(x => x.name), ['search'])
  assert.equal(tools[0].description, 'Search the web')
  const out = await client.callTool({ name: 'search', arguments: { query: 'mcp' } })
  assert.equal(out.content[0].text, 'results for mcp')
  assert.ok(hosted.seen.length > 0)
  for (const r of hosted.seen) {
    assert.equal(r.auth, 'Bearer rs_live_test')
    assert.equal(r.ua, `ristria-mcp/${VERSION}`)
  }
})

test('without a key, tools/list explains how to get one and nothing is sent', async t => {
  const hosted = await fakeHosted(t)
  const client = await connectTo(t, createProxyServer({ apiKey: '', url: hosted.url }))
  await assert.rejects(() => client.listTools(), /RISTRIA_API_KEY/)
  assert.equal(hosted.seen.length, 0)
})

test('an unreachable server gives the agent a readable tool error, not a broken transport', async t => {
  const client = await connectTo(t, createProxyServer({ apiKey: 'k', url: 'http://127.0.0.1:9/mcp' }))
  const out = await client.callTool({ name: 'search', arguments: { query: 'x' } })
  assert.equal(out.isError, true)
  assert.match(out.content[0].text, /^Error: /)
})

test('startProxyServer hands the agent the hosted server instructions', async t => {
  const hosted = await fakeHosted(t)
  const client = await connectTo(t, await startProxyServer({ apiKey: 'k', url: hosted.url }))
  assert.equal(client.getInstructions(), 'Pass intent on every search.')
  assert.equal((await client.callTool({ name: 'search', arguments: { query: 'a' } })).content[0].text, 'results for a')
})

test('startProxyServer still starts when the hosted server is unreachable, without instructions', async t => {
  const client = await connectTo(t, await startProxyServer({ apiKey: 'k', url: 'http://127.0.0.1:9/mcp' }, 2_000))
  assert.equal(client.getInstructions(), undefined)
  assert.equal((await client.callTool({ name: 'search', arguments: { query: 'x' } })).isError, true)
})

test('the hosted URL follows RISTRIA_MCP_URL, then RISTRIA_API_URL', () => {
  assert.equal(hostedMcpUrl({}), 'https://api.ristria.com/mcp')
  assert.equal(hostedMcpUrl({ RISTRIA_API_URL: 'http://localhost:8787/' }), 'http://localhost:8787/mcp')
  assert.equal(hostedMcpUrl({ RISTRIA_MCP_URL: 'https://x.test/mcp/k', RISTRIA_API_URL: 'http://y' }), 'https://x.test/mcp/k')
})

test('npx @ristria/mcp finds the server: a bin is named after the unscoped package name', async () => {
  const { readFileSync } = await import('node:fs')
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(pkg.bin[pkg.name.split('/').pop()], 'dist/index.js')
  assert.ok(pkg.description.length <= 255, 'npm cuts descriptions at 255 characters')
})
