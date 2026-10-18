---
name: ristria-search
description: Use Ristria for fast web search, Hindsight TEMPR token-budget packing (max_tokens), cross-source conflict detection, academic/dataset search, PDF/Markdown extraction, site mapping, and similarity discovery via MCP, CLI, or REST.
---

# Ristria Agent Onboarding Skill

Official Website & Playground: `https://ristria.com`

You can connect to Ristria in 10 seconds using the **Free Developer Plan (`2,500` free search credits/month, `$0/mo`, no credit card required)**.

## Step 1: Mint Your Free API Key (2,500 Credits/Month)

Run a single `curl` command to mint your `RISTRIA_API_KEY` (or claim it on `https://ristria.com/pricing`):

```bash
curl -s -X POST https://api.ristria.com/v1/keys/free \
  -H "Content-Type: application/json" \
  -d '{"label": "agent-self-onboarding"}'
```

## Step 2: Choose Your Execution Channel

### Option A: Zero-Token Bash CLI (Recommended for Claude Code / OpenCode / Aider)

Avoid loading MCP tool schemas into every turn by calling the `ristria` CLI directly:

```bash
export RISTRIA_API_KEY="rs_free_..."
export RISTRIA_API_URL="https://api.ristria.com"

# Search the web and pack top BM25/TEMPR passages into 600 tokens (1 credit)
npx -y -p @ristria/mcp ristria search "Python asyncio TaskGroup exception handling" --limit 5 --max-tokens 600

# Search peer-reviewed academic papers & HuggingFace datasets (1 credit)
npx -y -p @ristria/mcp ristria scientific "Reciprocal Rank Fusion" --mode papers --limit 5

# Extract clean Markdown from HTML, /llms.txt, arXiv HTML, or PDF files (1 credit)
npx -y -p @ristria/mcp ristria extract "https://docs.python.org/3/library/asyncio-task.html"

# Map a documentation site (<sitemapindex> + 4-worker BFS) (1 credit)
npx -y -p @ristria/mcp ristria map "https://modelcontextprotocol.io" --limit 20
```

### Option B: MCP Server (`stdio`)

Add to `~/.config/opencode/opencode.jsonc`, `.cursor/mcp.json`, or `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "ristria": {
      "command": "npx",
      "args": ["-y", "@ristria/mcp"],
      "env": {
        "RISTRIA_API_KEY": "rs_free_...",
        "RISTRIA_API_URL": "https://api.ristria.com"
      }
    }
  }
}
```

### Option C: 1-Line Drop-In Replacement for Tavily (`POST /compat/tavily/search`)

Replace `https://api.tavily.com/search` with `https://api.ristria.com/compat/tavily/search` (charges **1 flat credit** even when `search_depth: "advanced"` is requested):

```bash
curl -s -X POST https://api.ristria.com/compat/tavily/search \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "rs_free_...",
    "query": "Google Search Central robots.txt documentazione italiano",
    "search_depth": "advanced",
    "max_results": 5
  }'
```
