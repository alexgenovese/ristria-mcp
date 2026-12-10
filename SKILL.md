---
name: ristria-search
description: Use Ristria for web search (search-engine order, read in a real browser), clean page extraction, site mapping, crawling, similar pages and multi-step research with cited sources, via the hosted MCP server, the ristria CLI or the REST API.
---

# Ristria for agents

Website: `https://ristria.com`. Ristria needs an API key from a registered account. The Free plan gives 1,500 credits a
month, unlocked by a card check with no charge.

## Step 1: get an API key from your user

You can't create a key yourself. If `RISTRIA_API_KEY` isn't set, ask your user to:

1. Sign up at `https://ristria.com/sign-up` (GitHub, Google or email, verified).
2. Create a key at `https://app.ristria.com/keys` and copy it (it is shown once).
3. Give it to you, or export it as `RISTRIA_API_KEY`.

Never write the key into files that get committed.

## Step 2: pick a channel

### A. Hosted MCP server (recommended)

`https://api.ristria.com/mcp`, Streamable HTTP, header `Authorization: Bearer <key>`. For Claude Code:

```bash
claude mcp add --transport http --header "Authorization: Bearer $RISTRIA_API_KEY" ristria https://api.ristria.com/mcp
```

Other clients: README §1. Clients without remote MCP can run `npx -y @ristria/mcp` (a local stdio server that forwards
to the hosted one) with `RISTRIA_API_KEY` in its environment.

### B. Command line (no MCP schemas in your context)

```bash
export RISTRIA_API_KEY="<key>"
npx -y -p @ristria/mcp ristria search "python asyncio TaskGroup exception handling" --limit 5 --max-tokens 600
npx -y -p @ristria/mcp ristria research "MCP authorization" --depth mini
npx -y -p @ristria/mcp ristria extract "https://docs.python.org/3/library/asyncio-task.html"
npx -y -p @ristria/mcp ristria map "https://modelcontextprotocol.io" --limit 20
```

### C. REST API

```bash
curl -s -X POST https://api.ristria.com/v1/search \
  -H "Authorization: Bearer $RISTRIA_API_KEY" -H "Content-Type: application/json" \
  -d '{"query": "python asyncio TaskGroup", "limit": 5, "max_tokens": 600}'
```

## Step 3: choose the tool

The MCP server lists `web_search`, `extract` and `more` by default. Every tool below runs when called by name; if
your client only calls listed tools, call `more` with `tool` and `arguments` (same credits).

| Need | MCP tool | CLI / REST | Credits |
| :--- | :--- | :--- | :--- |
| Find pages on a topic | `web_search` or `search` (filters) | `ristria search`, `POST /v1/search` | 1 |
| Recent news, "this week/month" | `search` or `web_search` with `time_range` | `ristria search`, `POST /v1/search` | 1 |
| Read one page as Markdown | `extract` | `ristria extract`, `POST /v1/extract` | 1 |
| Read several pages | `extract_batch` | — | 2 up to 10 URLs |
| List a site's URLs | `map` | `ristria map`, `POST /v1/map` | 1 |
| Map and read a site section | `crawl` | `ristria crawl`, `POST /v1/crawl` | 5 |
| Pages like a given URL | `find_similar` | `ristria similar`, `POST /v1/similar` | 1 |
| Compare options, or a topic from several angles, with cited sources | `research` | `ristria research`, `POST /v1/research` | 3, or 5 with `depth: "pro"` |
| Papers and datasets | — | `ristria scientific`, `POST /v1/scientific` | 1 |

Tips:

- Pass `intent` on every search and research call: one sentence on what you need and what you will do with it.
- One good search is usually enough: read the best result with `extract` before searching again.
- To list a site's pages use `map`, not your own HTTP fetch of the HTML.
- Prefer `search` with `max_tokens` over `extract` on every result: you get the matching passages in one call.
- `research` returns sources and passages, not a written answer: write the synthesis yourself and cite the sources.
- On the Free plan, send at most 2 calls at once and 20 a minute (3 a minute for `crawl`, `research`,
  `extract_batch`). Above that you get HTTP 429 with `Retry-After`: wait and retry instead of sending more.
