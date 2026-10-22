---
name: ristria-search
description: Use Ristria for fast multi-provider web and news search, hybrid ranking with token-budget packing (max_tokens), cross-source conflict detection, academic/dataset search, PDF/Markdown extraction, site mapping, and similarity discovery via MCP, CLI, or REST.
---

# Ristria Agent Onboarding Skill

Official Website & Playground: `https://ristria.com`

Ristria needs an API key from a registered account. The **Free plan** includes `1,000` search credits per month (`$0/mo`, no credit card required).

## Step 1: Get an API Key From Your User

You can't create a key yourself: Ristria issues keys only to registered accounts with a verified email. If `RISTRIA_API_KEY` isn't set, ask your user to:

1. Sign up at `https://ristria.com/sign-up` (GitHub, Google or email).
2. Create a key at `https://ristria.com/dashboard/api-keys` and copy it (it is shown once).
3. Give it to you, or export it as `RISTRIA_API_KEY` in the environment you run in.

Never write the key into files that get committed. `POST /v1/keys/free` returns `410 KEY_ISSUANCE_DISABLED`: don't call it.

## Step 2: Choose Your Execution Channel

### Option A: Zero-Token Bash CLI (Recommended for Claude Code / OpenCode / Aider)

Avoid loading MCP tool schemas into every turn by calling the `ristria` CLI directly:

```bash
export RISTRIA_API_KEY="rs_live_..."
export RISTRIA_API_URL="https://api.ristria.com"

# Search the web and pack the top-ranked BM25 passages into 600 tokens (1 credit)
npx -y -p @ristria/mcp ristria search "Python asyncio TaskGroup exception handling" --limit 5 --max-tokens 600

# Search peer-reviewed academic papers & public datasets (1 credit)
npx -y -p @ristria/mcp ristria scientific "Reciprocal Rank Fusion" --mode papers --limit 5

# Extract clean Markdown from HTML, /llms.txt, scholarly HTML, or PDF files (1 credit)
npx -y -p @ristria/mcp ristria extract "https://docs.python.org/3/library/asyncio-task.html"

# Map a documentation site (<sitemapindex> + 4-worker BFS) (1 credit)
npx -y -p @ristria/mcp ristria map "https://modelcontextprotocol.io" --limit 20
```

### Option B: MCP Server (`stdio`)

Add to `.cursor/mcp.json` or `claude_desktop_config.json` (for OpenCode, see the next block):

```json
{
  "mcpServers": {
    "ristria": {
      "command": "npx",
      "args": ["-y", "@ristria/mcp"],
      "env": {
        "RISTRIA_API_KEY": "rs_live_...",
        "RISTRIA_API_URL": "https://api.ristria.com"
      }
    }
  }
}
```

OpenCode uses its own format: each server sits directly under `mcp` in `~/.config/opencode/opencode.json`, with `command` as an array:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ristria": {
      "type": "local",
      "command": ["npx", "-y", "@ristria/mcp"],
      "enabled": true,
      "environment": {
        "RISTRIA_API_KEY": "rs_live_...",
        "RISTRIA_API_URL": "https://api.ristria.com"
      }
    }
  }
}
```

### Option C: REST API (`POST /v1/search`)

Call the REST API directly from any HTTP client, backend, or agent framework:

```bash
curl -s -X POST https://api.ristria.com/v1/search \
  -H "Authorization: Bearer rs_live_..." \
  -H "Content-Type: application/json" \
  -d '{"query": "...", "include_highlights": true, "max_tokens": 600}'
```
