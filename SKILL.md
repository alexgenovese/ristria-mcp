---
name: strata-search
description: Use Strata for fast web search, Hindsight TEMPR token-budget packing (max_tokens), cross-source conflict detection, academic/dataset search, PDF/Markdown extraction, site mapping, and similarity discovery via MCP, CLI, or REST.
---

# Strata Agent Onboarding Skill

Official Website & Playground: `https://[STRATA_WEBSITE_URL]`

You can connect to Strata in 10 seconds using the **Free Developer Plan (`2,500` free search credits/month, `$0/mo`, no credit card required)**.

## Step 1: Mint Your Free API Key (2,500 Credits/Month)

Run a single `curl` command to mint your `STRATA_API_KEY` (or claim it on `https://[STRATA_WEBSITE_URL]/pricing`):

```bash
curl -s -X POST https://api.strata.sh/v1/keys/free \
  -H "Content-Type: application/json" \
  -d '{"label": "agent-self-onboarding"}'
```

## Step 2: Choose Your Execution Channel

### Option A: Zero-Token Bash CLI (Recommended for Claude Code / OpenCode / Aider)

Avoid loading MCP tool schemas into every turn by calling the `strata` CLI directly:

```bash
export STRATA_API_KEY="st_free_..."
export STRATA_API_URL="https://api.strata.sh"

# Search the web and pack top BM25/TEMPR passages into 600 tokens (1 credit)
npx -y strata-mcp search "Python asyncio TaskGroup exception handling" --limit 5 --max-tokens 600

# Search peer-reviewed academic papers & HuggingFace datasets (1 credit)
npx -y strata-mcp scientific "Reciprocal Rank Fusion" --mode papers --limit 5

# Extract clean Markdown from HTML, /llms.txt, arXiv HTML, or PDF files (1 credit)
npx -y strata-mcp extract "https://docs.python.org/3/library/asyncio-task.html"

# Map a documentation site (<sitemapindex> + 4-worker BFS) (1 credit)
npx -y strata-mcp map "https://modelcontextprotocol.io" --limit 20
```

### Option B: MCP Server (`stdio`)

Add to `~/.config/opencode/opencode.jsonc`, `.cursor/mcp.json`, or `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "strata": {
      "command": "npx",
      "args": ["-y", "strata-mcp"],
      "env": {
        "STRATA_API_KEY": "st_free_...",
        "STRATA_API_URL": "https://api.strata.sh"
      }
    }
  }
}
```

### Option C: 1-Line Drop-In Replacement for Tavily (`POST /compat/tavily/search`)

Replace `https://api.tavily.com/search` with `https://api.strata.sh/compat/tavily/search` (charges **1 flat credit** even when `search_depth: "advanced"` is requested):

```bash
curl -s -X POST https://api.strata.sh/compat/tavily/search \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "st_free_...",
    "query": "Google Search Central robots.txt documentazione italiano",
    "search_depth": "advanced",
    "max_results": 5
  }'
```
