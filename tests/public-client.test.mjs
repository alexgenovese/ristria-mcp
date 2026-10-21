import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { runRistriaCli } from '../dist/cli.js'
import { callRistriaCloud } from '../dist/cloud-client.js'

async function startMockCloud(t) {
  const seenAuth = []
  const mockCloud = http.createServer(async (req, res) => {
    seenAuth.push(req.headers.authorization)
    res.setHeader('Content-Type', 'application/json')
    res.end(
      JSON.stringify({
        query: 'Python asyncio TaskGroup',
        total: 1,
        cache_hit: true,
        results: [{ position: 1, title: 'Python Docs', url: 'https://docs.python.org' }],
      }),
    )
  })
  await new Promise(r => mockCloud.listen(0, '127.0.0.1', r))
  t.after(() => mockCloud.close())
  return { baseUrl: `http://127.0.0.1:${mockCloud.address().port}`, seenAuth }
}

test('Ristria thin client computes the list-price cost comparison and proxies CLI commands to Ristria Cloud', async t => {
  const costRes = await runRistriaCli(['cost', '--searches', '100000'], {})
  assert.equal(costRes.exitCode, 0)
  // 100,000 searches on the 2026-10-20 list: Scale (60,000 credits) plus 40,000 extra at $2.50 per 1k.
  assert.equal(costRes.data.ristria.plan, 'Scale')
  assert.equal(costRes.data.ristria.monthlyCostUsd, 249)
  assert.ok(costRes.data.savingsVsTavilyPct >= 80) // $249 vs $1,600 on Tavily advanced search

  const missingKey = await callRistriaCloud('/v1/search', { query: 'test' }, { apiKey: '' })
  assert.equal(missingKey.ok, false)
  assert.equal(missingKey.status, 401)
  assert.equal(missingKey.data.error, 'MISSING_RISTRIA_API_KEY')

  const { baseUrl, seenAuth } = await startMockCloud(t)
  const proxied = await runRistriaCli(
    ['search', 'Python asyncio TaskGroup', '--limit', '3'],
    { RISTRIA_API_KEY: 'rs_free_test_123', RISTRIA_API_URL: baseUrl },
  )
  assert.equal(proxied.exitCode, 0)
  assert.equal(proxied.data.cache_hit, true)
  assert.deepEqual(seenAuth, ['Bearer rs_free_test_123'])
})

test('legacy STRATA_API_KEY / STRATA_API_URL still work as a fallback', async t => {
  const { baseUrl, seenAuth } = await startMockCloud(t)
  const proxied = await runRistriaCli(
    ['search', 'Python asyncio TaskGroup', '--limit', '3'],
    { STRATA_API_KEY: 'legacy_test_key', STRATA_API_URL: baseUrl },
  )
  assert.equal(proxied.exitCode, 0)
  assert.equal(proxied.data.cache_hit, true)
  assert.deepEqual(seenAuth, ['Bearer legacy_test_key'])

  const preferNew = await runRistriaCli(
    ['search', 'Python asyncio TaskGroup'],
    { RISTRIA_API_KEY: 'rs_free_new', STRATA_API_KEY: 'legacy_test_key', RISTRIA_API_URL: baseUrl },
  )
  assert.equal(preferNew.exitCode, 0)
  assert.equal(seenAuth.at(-1), 'Bearer rs_free_new')
})

test('callRistriaCloud (MCP server path) falls back to STRATA_* from process.env', async t => {
  const { baseUrl, seenAuth } = await startMockCloud(t)
  const saved = { ...process.env }
  t.after(() => {
    for (const k of ['RISTRIA_API_KEY', 'RISTRIA_API_URL', 'STRATA_API_KEY', 'STRATA_API_URL']) {
      if (saved[k] === undefined) delete process.env[k]
      else process.env[k] = saved[k]
    }
  })
  delete process.env.RISTRIA_API_KEY
  delete process.env.RISTRIA_API_URL
  process.env.STRATA_API_KEY = 'legacy_env_key'
  process.env.STRATA_API_URL = baseUrl

  const res = await callRistriaCloud('/v1/search', { query: 'test' })
  assert.equal(res.ok, true)
  assert.deepEqual(seenAuth, ['Bearer legacy_env_key'])
})

test('ristria help lists the commands and the environment variables', async () => {
  for (const argv of [[], ['help'], ['--help'], ['-h']]) {
    const res = await runRistriaCli(argv, {})
    assert.equal(res.exitCode, 0)
    for (const command of ['search', 'scientific', 'extract', 'map', 'similar', 'cost']) {
      assert.match(res.text, new RegExp(`\\n  ${command} `))
    }
    assert.match(res.text, /RISTRIA_API_KEY/)
    assert.match(res.text, /RISTRIA_API_URL/)
  }
  const unknown = await runRistriaCli(['serch', 'x'], {})
  assert.equal(unknown.exitCode, 1)
  assert.match(unknown.data.hint, /ristria help/)
})
