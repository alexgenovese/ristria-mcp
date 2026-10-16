import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { runStrataCli } from '../dist/cli.js'
import { callStrataCloud } from '../dist/cloud-client.js'

test('Strata thin client computes Grade-A verified cost comparison and proxies CLI commands to Strata Cloud', async t => {
  const costRes = await runStrataCli(['cost', '--searches', '100000'], {})
  assert.equal(costRes.exitCode, 0)
  assert.equal(costRes.data.strata.plan, 'Team')
  assert.equal(costRes.data.strata.monthlyCostUsd, 49)
  assert.ok(costRes.data.savingsVsTavilyPct >= 95)

  const missingKey = await callStrataCloud('/v1/search', { query: 'test' }, { apiKey: '' })
  assert.equal(missingKey.ok, false)
  assert.equal(missingKey.status, 401)

  const mockCloud = http.createServer(async (req, res) => {
    assert.equal(req.headers.authorization, 'Bearer st_free_test_123')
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
  const baseUrl = `http://127.0.0.1:${mockCloud.address().port}`

  const proxied = await runStrataCli(
    ['search', 'Python asyncio TaskGroup', '--limit', '3'],
    { STRATA_API_KEY: 'st_free_test_123', STRATA_API_URL: baseUrl },
  )
  assert.equal(proxied.exitCode, 0)
  assert.equal(proxied.data.cache_hit, true)
})
