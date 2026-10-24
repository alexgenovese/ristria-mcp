#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { callRistriaCloud } from './cloud-client.js'

const server = new McpServer({
  name: 'ristria',
  version: '1.6.0',
})

function wrapCloudResult(uri: string, res: { ok: boolean; data: unknown }) {
  return {
    isError: !res.ok,
    content: [
      {
        type: 'resource' as const,
        resource: {
          uri,
          mimeType: 'application/json' as const,
          text: JSON.stringify(res.data),
        },
      },
    ],
  }
}

server.registerTool(
  'growth_search_cascade',
  {
    title: 'Ristria Web Search with Delta Context Compression, Version Guard & Conflict Detection',
    description:
      'Search the web via Ristria Cloud with multi-provider web and news search, SimHash 64-bit Delta Context Compression (-40 to -60% LLM input tokens across multi-source passages), SDK Version & Deprecation Guard (version_meta), Deterministic Evidence Bundle Pinning (evidence_bundle_hash), max_tokens packing, and cross-source conflict detection. Returns Google People Also Ask questions and related searches at no extra cost; places, shopping, news, images and videos verticals are optional add-ons.',
    inputSchema: z.object({
      query: z.string().min(2).max(200),
      limit: z.number().int().min(1).max(20).default(10),
      category: z
        .enum(['general', 'news', 'research_paper', 'github', 'pdf', 'company'])
        .optional(),
      language: z.string().default('en'),
      country: z.string().optional(),
      location: z.string().min(2).max(120).optional().describe('City or region for local results, e.g. "Milan, Lombardy, Italy"'),
      pages: z.number().int().min(1).max(3).default(1).describe('Google pages of 10 results to fetch; +1 credit per page after the first'),
      include_serp_features: z.boolean().default(true).describe('Return People Also Ask questions and related searches (free)'),
      include_verticals: z
        .array(z.enum(['places', 'shopping', 'news', 'images', 'videos']))
        .max(5)
        .optional()
        .describe('Extra Google verticals: +1 credit each, +2 for shopping'),
      time_range: z.enum(['day', 'week', 'month', 'year']).optional(),
      include_domains: z.array(z.string()).optional(),
      include_domains_mode: z.enum(['restrict', 'prefer']).default('restrict'),
      exclude_domains: z.array(z.string()).optional(),
      include_highlights: z.boolean().default(true),
      include_raw_content: z.boolean().default(false),
      max_tokens: z.number().int().min(256).max(32000).optional(),
    }),
  },
  async params => {
    const res = await callRistriaCloud('/v1/search', params)
    return wrapCloudResult('result://growth_search_cascade', res)
  },
)

server.registerTool(
  'growth_extract_content',
  {
    title: 'Extract Clean Markdown from HTML, /llms.txt, Scholarly HTML, or PDF',
    description: 'Extract readable text/markdown from a URL via Ristria Cloud.',
    inputSchema: z.object({
      url: z.string().url(),
      bypass_cache: z.boolean().default(false),
      max_chars: z.number().int().min(500).max(50000).default(10000),
    }),
  },
  async params => {
    const res = await callRistriaCloud('/v1/extract', params)
    return wrapCloudResult('result://growth_extract_content', res)
  },
)

server.registerTool(
  'growth_map',
  {
    title: 'Map Website URL Structure (<sitemapindex> + Concurrent BFS)',
    description: 'Discover URLs on a website via Ristria Cloud.',
    inputSchema: z.object({
      url: z.string().url(),
      max_depth: z.number().int().min(1).max(5).default(2),
      max_breadth: z.number().int().min(1).max(100).default(20),
      limit: z.number().int().min(1).max(200).default(50),
      instructions: z.string().optional(),
    }),
  },
  async params => {
    const res = await callRistriaCloud('/v1/map', params)
    return wrapCloudResult('result://growth_map', res)
  },
)

server.registerTool(
  'growth_find_similar',
  {
    title: 'Find Semantically & Structurally Similar Pages',
    description: 'Find pages similar to a seed URL via Ristria Cloud.',
    inputSchema: z.object({
      url: z.string().url(),
      limit: z.number().int().min(1).max(20).default(10),
      exclude_source_domain: z.boolean().default(true),
    }),
  },
  async params => {
    const res = await callRistriaCloud('/v1/similar', params)
    return wrapCloudResult('result://growth_find_similar', res)
  },
)

server.registerTool(
  'growth_scientific',
  {
    title: 'Search Academic Papers & AI Datasets (Open Scholarly Indexes & Public Dataset Hubs)',
    description: 'Search academic papers and datasets via Ristria Cloud.',
    inputSchema: z.object({
      query: z.string().min(2).max(300),
      mode: z.enum(['papers', 'datasets']).default('papers'),
      category: z.string().optional(),
      limit: z.number().int().min(1).max(25).default(10),
    }),
  },
  async params => {
    const res = await callRistriaCloud('/v1/scientific', params)
    return wrapCloudResult('result://growth_scientific', res)
  },
)

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
}

main().catch(err => {
  console.error('Fatal error:', err)
  process.exit(1)
})
