# Ristria (`@ristria/mcp` & `ristria` CLI)

**Tavily and Exa sell 10 links with snippets. Ristria delivers deduplicated, version-verified, conflict-resolved context that cuts your agent's token bill by up to 60%.**

[![License: MIT](https://img.shields.io/badge/License-MIT-0b7a6b.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-0f172a)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-%3E%3D20-15803d)](https://nodejs.org/)
[![Free Tier](https://img.shields.io/badge/Free_Plan-1%2C000_Credits%2Fmo-d94e1f)](https://ristria.com/pricing)

- **Official Website & Interactive Workbench:** [`https://ristria.com`](https://ristria.com)
- **Sign Up & Get a Free API Key (1,000 credits/month):** [`https://ristria.com/sign-up`](https://ristria.com/sign-up), then manage your keys at [`https://ristria.com/dashboard/api-keys`](https://ristria.com/dashboard/api-keys)
- **Hosted MCP Endpoint (no install):** `https://api.ristria.com/mcp` — see [1.0](#10-hosted-mcp-server-no-install)
- **Live Playground:** [`https://ristria.com/playground`](https://ristria.com/playground)
- **Reproducible Benchmarks:** [`https://ristria.com/benchmarks`](https://ristria.com/benchmarks)
- **Pricing & Cost Calculator:** [`https://ristria.com/pricing`](https://ristria.com/pricing)
- **Developer Documentation:** [`https://ristria.com/docs`](https://ristria.com/docs)

---

## Free Developer Plan — `1,000` Free Search Credits / Month

Every developer can start on the **Ristria Free Plan (`$0 / month`, no credit card required)** after signing up:

- **`1,000` free credits renewed every month** (`1 credit` = `1 search with Delta-compressed BM25 passage highlights`, `1 URL/PDF extraction`, `1 site map`, or `1 academic/dataset query`).
- **3 Built-In Killer Features in 1 Flat Credit:**
  1. **Delta Context Compression (`context_compression`):** 64-bit SimHash strips redundant boilerplate repeated across results `#2..#10`, returning only net-new (`delta`) passages and cutting LLM input tokens by **40–60%**.
  2. **SDK Version & Deprecation Guard (`version_meta`):** Detects software/SDK versions (`detected_version`, `version_match`), flags `@deprecated` / legacy notices (`is_deprecated_warning`), and demotes outdated docs automatically.
  3. **Deterministic Evidence Pinning & Conflict Detection (`evidence_bundle_hash` + `conflict_report`):** SHA-256 content hashes and automatic numeric/temporal conflict detection across sources.
- **Get your key in two steps:** sign up at [`https://ristria.com/sign-up`](https://ristria.com/sign-up) with GitHub, Google or email (the email must be verified), then create a key at [`https://ristria.com/dashboard/api-keys`](https://ristria.com/dashboard/api-keys). Keys are shown once: copy yours right away.
- **Every key belongs to a registered account.** Ristria doesn't issue anonymous keys: `POST /v1/keys/free` returns `410 KEY_ISSUANCE_DISABLED`.

> **Agent Self-Onboarding:** Are you an AI coding agent (Claude Code, OpenCode, Cursor, Codex, Windsurf, Cline)? Read [`SKILL.md`](SKILL.md) or [`llms.txt`](llms.txt): ask your user to sign up and paste their key, then run your first query in one command.

![Ristria Layered Architecture (4 layers, 3 access channels)](assets/architecture-ristria.svg)

---

## 1. How to Connect Ristria to Every Supported AI Agent

Once you have created your `rs_live_...` key in the [dashboard](https://ristria.com/dashboard/api-keys), connect your preferred agent using the configuration below.

### 1.0 Hosted MCP Server (no install)

Ristria runs the MCP server for you at **`https://api.ristria.com/mcp`** (Streamable HTTP). You don't need Node.js or the `@ristria/mcp` package: point your client at the URL and authenticate with an API key from your Ristria account.

**1. Create an account and an API key.**
1. Sign up at [`https://ristria.com/sign-up`](https://ristria.com/sign-up) and verify your email. The Free plan includes 1,000 credits per month, no credit card.
2. Open [`https://ristria.com/dashboard/api-keys`](https://ristria.com/dashboard/api-keys) and create a key. It is shown only once: copy it right away. The dashboard also shows the configuration snippets below with your key already filled in.
3. Upgrade your plan or buy credit packs at [`https://ristria.com/dashboard/billing`](https://ristria.com/dashboard/billing).

The hosted endpoint accepts only keys created in the dashboard of a registered account with a verified email. You can revoke or rotate a key from the dashboard at any time; a revoked key stops working within 30 seconds.

**2. Connect your client.** Send the key as `Authorization: Bearer <key>`. Clients that can't set headers can put the key in the URL instead: `https://api.ristria.com/mcp/<YOUR_API_KEY>`. Treat that URL like a password: don't commit it or share it.

**Claude Code:**
```bash
claude mcp add --transport http --header "Authorization: Bearer rs_live_YOUR_API_KEY" ristria https://api.ristria.com/mcp
```

**Claude (web and desktop):** Settings → Connectors → *Add custom connector*, URL `https://api.ristria.com/mcp/rs_live_YOUR_API_KEY`.

**Cursor** (`~/.cursor/mcp.json`):
```json
{
  "mcpServers": {
    "ristria": {
      "url": "https://api.ristria.com/mcp",
      "headers": { "Authorization": "Bearer rs_live_YOUR_API_KEY" }
    }
  }
}
```

**OpenAI Codex CLI** (`~/.codex/config.toml`, with `RISTRIA_API_KEY` exported in your shell):
```toml
[mcp_servers.ristria]
url = "https://api.ristria.com/mcp"
bearer_token_env_var = "RISTRIA_API_KEY"
```

**OpenCode** (`~/.config/opencode/opencode.json`):
```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ristria": {
      "type": "remote",
      "url": "https://api.ristria.com/mcp",
      "enabled": true,
      "headers": { "Authorization": "Bearer rs_live_YOUR_API_KEY" }
    }
  }
}
```

**n8n** (MCP Client Tool node): Server Transport *HTTP Streamable*, Endpoint `https://api.ristria.com/mcp`, Authentication *Bearer Auth* with your API key as the token.

**Windsurf** (`~/.codeium/windsurf/mcp_config.json`):
```json
{
  "mcpServers": {
    "ristria": { "serverUrl": "https://api.ristria.com/mcp/rs_live_YOUR_API_KEY" }
  }
}
```

**3. Check it works.** Run `/mcp` in Claude Code or Codex, or open the MCP panel of your client: the `ristria` server should list its tools.

**Tools and credits.** The hosted server exposes `growth_search_cascade`, `growth_search_social`, `growth_find_similar`, `growth_map`, `growth_crawl`, `growth_research`, `growth_extract_content`, `growth_extract_batch` and `growth_analyze_content_gap`. Each tool call costs the same credits as the matching REST endpoint, and failed calls are free. Every result includes a `usage` object with the credits charged and your remaining balance. Pricing: [`https://ristria.com/pricing`](https://ristria.com/pricing). Docs: [`https://ristria.com/docs`](https://ristria.com/docs).

**Rate limits.** Each key is limited by its account's plan:

| Plan | Requests per second | Requests in parallel |
| :--- | :--- | :--- |
| Free | 2 | 2 |
| Starter | 15 | 5 |
| Team | 50 | 10 |
| Scale | 100 | 20 |

Requests above the limit get `429` with a `Retry-After` header and are not charged. Repeated attempts with invalid keys from the same IP are blocked for 15 minutes.

Prefer a local process, or need the zero-token CLI? Use the `npx -y @ristria/mcp` configurations below: they call the same cloud API.

### 1.1 Claude Code (Anthropic CLI)

**Option A — Plugin Marketplace (1-command install):**
```bash
claude plugin marketplace add alexgenovese/ristria-mcp
claude plugin install ristria-mcp@ristria
```

**Option B — Native MCP Registration (`claude mcp add`):**
```bash
claude mcp add ristria \
  -e RISTRIA_API_KEY="rs_live_YOUR_API_KEY" \
  -e RISTRIA_API_URL="https://api.ristria.com" \
  -- npx -y @ristria/mcp
```

---

### 1.2 OpenAI Codex CLI

**Option A — Plugin Marketplace:**
```bash
codex plugin marketplace add alexgenovese/ristria-mcp --ref main
codex plugin add ristria-mcp@ristria-marketplace
```

**Option B — `~/.codex/config.toml`:**
```toml
[mcp_servers.ristria]
command = "npx"
args = ["-y", "@ristria/mcp"]
env = { RISTRIA_API_KEY = "rs_live_YOUR_API_KEY", RISTRIA_API_URL = "https://api.ristria.com" }
```

---

### 1.3 OpenCode (`~/.config/opencode/opencode.json`)

OpenCode doesn't use the `mcpServers` format: `command` is an array and the variables go in `environment`. Add `"ristria"` to `~/.config/opencode/opencode.json` (or `.jsonc`), or to `opencode.json` in the project root. This shape works on every OpenCode version; OpenCode 2 also accepts its newer form, `mcp.servers.ristria` with `"disabled": false`. Run `opencode mcp list` to check that `ristria` shows as connected.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ristria": {
      "type": "local",
      "command": ["npx", "-y", "@ristria/mcp"],
      "enabled": true,
      "environment": {
        "RISTRIA_API_KEY": "rs_live_YOUR_API_KEY",
        "RISTRIA_API_URL": "https://api.ristria.com"
      }
    }
  }
}
```

---

### 1.4 Cursor (`.cursor/mcp.json` or `~/.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "ristria": {
      "command": "npx",
      "args": ["-y", "@ristria/mcp"],
      "env": {
        "RISTRIA_API_KEY": "rs_live_YOUR_API_KEY",
        "RISTRIA_API_URL": "https://api.ristria.com"
      }
    }
  }
}
```

---

### 1.5 Windsurf / Codeium (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "ristria": {
      "command": "npx",
      "args": ["-y", "@ristria/mcp"],
      "env": {
        "RISTRIA_API_KEY": "rs_live_YOUR_API_KEY",
        "RISTRIA_API_URL": "https://api.ristria.com"
      }
    }
  }
}
```

---

### 1.6 Claude Desktop (`claude_desktop_config.json`) & Cline / Roo Code (`cline_mcp_settings.json`)

```json
{
  "mcpServers": {
    "ristria": {
      "command": "npx",
      "args": ["-y", "@ristria/mcp"],
      "env": {
        "RISTRIA_API_KEY": "rs_live_YOUR_API_KEY",
        "RISTRIA_API_URL": "https://api.ristria.com"
      }
    }
  }
}
```

---

### 1.7 Zero-Token Bash CLI (`Aider`, `OpenHands`, `SWE-agent`, `Devin`, CI/CD scripts)

Agents with shell access can call the `ristria` CLI directly without loading MCP tool schemas into their system prompt (saving ~`3,000` prompt tokens per turn):

```bash
export RISTRIA_API_KEY="rs_live_YOUR_API_KEY"
export RISTRIA_API_URL="https://api.ristria.com"

# 1. Web Search with a token budget cap (1 credit)
npx -y -p @ristria/mcp ristria search "Python asyncio TaskGroup exception handling" --limit 5 --max-tokens 600 --highlights

# 2. Academic Papers & Datasets Search (1 credit)
npx -y -p @ristria/mcp ristria scientific "Reciprocal Rank Fusion" --mode papers --limit 5

# 3. Extract Clean Markdown from HTML, /llms.txt, scholarly HTML/MathML, or PDF (1 credit)
npx -y -p @ristria/mcp ristria extract "https://docs.python.org/3/library/asyncio-task.html"

# 4. Map Website URL Structure (<sitemapindex> + 4-worker BFS) (1 credit)
npx -y -p @ristria/mcp ristria map "https://modelcontextprotocol.io" --limit 20

# 5. Find Semantically & Structurally Similar Pages (1 credit)
npx -y -p @ristria/mcp ristria similar "https://docs.python.org/3/library/asyncio-task.html" --limit 5

# 6. Local Workload Cost Estimator (0 credits, offline)
npx -y -p @ristria/mcp ristria cost --searches 25000 --extracts 5000 --research 500
```

---

## 2. Published Pricing & Credit Accounting (List Prices Verified 2026-10-14)

In accordance with European and Italian rules on objective, verifiable comparative information (**EU Directive 2006/114/EC** and **Italian Legislative Decree D.Lgs. 145/2007, Art. 4**), the tables below compare exclusively **published list prices and credit accounting rules** (Section 2) and **measured benchmark results** (Section 3) across search and extraction APIs designed for the same AI agent use cases.

### 2.1 Free Allowance & Credit Weight

| Published Pricing Parameter | **Ristria (`@ristria/mcp` v1.5)** | **Tavily Search API** | **Exa AI API** | **Firecrawl API** |
| :--- | :--- | :--- | :--- | :--- |
| **Free Monthly Allowance** | **`2,500` credits / month** (`$0`) | `1,000` credits / month (`$0`) | `$10` initial credit | `500`–`1,000` credits (`$0`) |
| **Search + Passage Highlights Credit Weight** | **`1 credit`** (BM25 passage highlights included) | `2 credits` (`search_depth: "advanced"`) | `$7.00 / 1,000` searches (`1–25` results) | `2 credits` per search with content |

### 2.2 Published Monthly Cost Comparison by Workload

The following table compares the published monthly list price required to execute **search queries with extracted passage highlights** (`1 credit` per search on Ristria vs `2 credits` per `advanced` search on Tavily and `2 credits` per search on Firecrawl):

![Monthly cost comparison (chart drawn for the 14 October list, 100,000 searches; the table below is the 20 October list)](assets/cost-comparison.svg)

| Monthly Workload (Searches with Extracted Passages) | **Ristria Plan & Published Price** | **Tavily Published Price** (`2 cr/search` on `advanced`) | **Exa AI Published Rate** (`Lite`, `$4 / 1k` searches, highlights included) | **Firecrawl Published Plan** (`2 cr/search`) | **Calculated Cost Difference (Ristria vs Alternatives)** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **2,500 Searches / mo** | **Free Plan — `$0 / mo`** (`2,500` cr) | `$40 / mo` PAYG (`5,000` cr at `$0.008/cr`) | `$10 / mo` | Hobby Plan — `$19 / mo` (`5,000` cr) | **`$0` vs `$10–$40 / mo`** |
| **8,000 Searches / mo** | **Starter Plan — `$19 / mo`** (`8,000` cr) | `$80–$128 / mo` (`16,000` cr at `$0.005–$0.008/cr`) | `$32 / mo` | Standard `$99 / mo` (`16,000` cr) |
| **20,000 Searches / mo** | **Team Plan — `$49 / mo`** (`20,000` cr) | `$200–$320 / mo` (`40,000` cr) | `$80 / mo` | Standard `$99 / mo` (`40,000` cr; includes `50k` searches, so less per search at this volume) |
| **60,000 Searches / mo** | **Scale Plan — `$149 / mo`** (`60,000` cr) | `$600–$960 / mo` (`120,000` cr) | `$240 / mo` | Growth `$399 / mo` (`120,000` cr) |

*Primary pricing sources (public list prices; Tavily and Firecrawl verified 2026-10-14, Exa 2026-10-22):*
- *Tavily API Credit Weighting & Pricing (`basic` = 1 credit, `advanced` = 2 credits, PAYG `$0.008/credit`, subscription tiers): [`docs.tavily.com/documentation/api-credits`](https://docs.tavily.com/documentation/api-credits) and [`tavily.com/#pricing`](https://tavily.com/#pricing).*
- *Exa AI API Pricing, Exa 3.0 of 2026-10-19 (`Lite` `$4.00 / 1k` searches with highlights included, `Auto` `$7.00 / 1k`, `$1.00 / 1k` content pages; verified 2026-10-22): [`exa.ai/pricing`](https://exa.ai/pricing).*
- *Firecrawl Pricing & Credit Rules: [`firecrawl.dev/pricing`](https://www.firecrawl.dev/pricing).*

---

## 3. Measured E2E Latency & Relevance Benchmarks

All benchmark results below were measured on live network traffic on **October 15, 2026** from the same test harness and network environment. Only Ristria and Tavily were measured; other providers appear in Section 2 for list-price comparison only. Methodology and raw results are available on request.

![Live E2E Latency and Multilingual Precision@5 Comparison](assets/latency-and-accuracy.svg)

| Task ID | Disclosed Query & Workload | Tavily MCP (Observed) | Ristria v1.5 (Observed) | Technical Observation |
| :--- | :--- | :--- | :--- | :--- |
| **`HTTP`** | **Repeat Agent Query (`POST /v1/search`)**<br>Normalized `SHA-256` L1/L2 `SerpCache` | Not compared | **`2 ms`** (`cache_hit: true`, `0` upstream calls) | Canonical query normalization serves identical multi-agent queries from RAM/disk cache. |
| **`s06`** | **Token Budget Packing (`max_tokens: 600`)**<br>`Python asyncio TaskGroup exception handling` | Not compared | **`1,078 ms`** (`docs.python.org` at **#1**, `342 / 600` tokens packed) | Best-first token packing skips oversized chunks to fit concise passages within `max_tokens`. |
| **`s01`** | **Technical Search EN + 3-Page Highlights**<br>`Python asyncio TaskGroup exception handling documentation` | `1,940 ms` (`5/5` relevant, `docs.python.org` at #4) | **`1,926 ms`** (`5/5` relevant, `anyio` #1, `docs.python.org` **#2**) | URL-aware Okapi BM25 ranking boosts official `docs.*` hosts. |
| **`s02`** | **Academic Paper Search + PDF Extraction**<br>`Reciprocal Rank Fusion Cormack Clarke Buettcher SIGIR 2009` | `1,196 ms` (`5/5` relevant) | **`1,929 ms`** (`5/5` relevant + `64 ms` serverless PDF extraction) | Extracts `9,482` chars from `cormacksigir09-rrf.pdf` without headless browser overhead. |
| **`s03`** | **Multilingual Technical Docs (Italian)**<br>`Google Search Central sitemap robots.txt documentazione italiano` | `0/5` relevant, off-topic results (`1,709 ms`) | **`5/5` relevant (`2,340 ms`)**<br>*(#1 `developers.google.com/.../robots/intro?hl=it`)* | Explicit language and region parameters keep non-English technical queries on-topic. |
| **`s04`** | **Negative Control (Non-Existent Entity)**<br>`"Velrion QZ-9274" "official documentation"` | `5` unrelated results (`1,462 ms`) | **`0` results (`777 ms`, `status: "empty"`)** | Exact-match verification returns an empty set rather than unrelated pages when an entity does not exist. |
| **`s05`** | **Fresh News Filter (`time_range: "week"`)**<br>`Model Context Protocol AI agents` (`category: "news"`) | Not compared | **`747 ms`** (`5/5` dated news articles) | Dedicated news search with a one-week freshness window. |

---

## 4. Available MCP Tools & Credit Schedule

| Tool Name | Cloud Endpoint | Credit Weight | Input / Output Summary |
| :--- | :--- | :--- | :--- |
| `growth_search_cascade` | `POST /v1/search` | **1 credit** (+1 per extra page, +1 per vertical, +2 for shopping) | Multi-provider web and news search, Okapi BM25 + hybrid ranking with recency, proof-count and entity-overlap boosts, `max_tokens` packing, and `conflict_report`. Includes Google People Also Ask and related searches for free; `location`, `pages` and `include_verticals` (`places`, `shopping`, `news`, `images`, `videos`) are optional. |
| `growth_scientific` | `POST /v1/scientific` | **1 credit** | Concurrent academic &amp; dataset search across open scholarly indexes, preprint servers, and public dataset hubs. |
| `growth_extract_content` | `POST /v1/extract` | **1 credit** | Clean Markdown extraction from HTML, `/llms.txt`, scholarly HTML (`MathML` $\to$ LaTeX), and `.pdf` (serverless PDF extraction), with headless rendering for JS SPAs. |
| `growth_map` | `POST /v1/map` | **1 credit** | Site URL discovery via `/robots.txt`, `/sitemap.xml` (`<sitemapindex>`), and 4-worker concurrent BFS. |
| `growth_find_similar` | `POST /v1/similar` | **1 credit** | Seed URL profiling with lexical, BM25 and entity-overlap similarity. |

---

## 5. Legal & Comparative Methodology Notice (EU Directive 2006/114/EC & D.Lgs. 145/2007)

1. **Objectivity & Verifiability:** All pricing figures and credit weights reported in Section 2 are public list prices taken from each provider's publicly accessible pricing documentation, verified on **2026-10-14** (Tavily, Firecrawl) and **2026-10-22** (Exa). Users can verify current workload calculations at any time using `npx -y -p @ristria/mcp ristria cost` or by inspecting [`src/cost-calculator.ts`](src/cost-calculator.ts).
2. **Workload Scope:** Cost comparisons reflect workloads where the AI agent requests search results together with extracted text passages (`1 credit` on Ristria vs `search_depth: "advanced"` at `2 credits` on Tavily and `2 credits` per search on Firecrawl). For basic snippet-only searches (`search_depth: "basic"`), Tavily charges `1 credit` per request. Enterprise custom volume agreements may differ from published self-serve tiers.
3. **Benchmark Reproducibility:** Latency and relevance figures in Section 3 reflect point-in-time measurements recorded on October 15, 2026. Exa and Firecrawl were not tested. Search rankings and network latencies vary depending on geographic location, query phrasing, and upstream cache state. Methodology and raw results are available on request.
4. **Trademarks:** *Tavily*, *Exa*, *Firecrawl*, *Claude*, *OpenAI*, *Cursor*, and *Windsurf* are trademarks or registered trademarks of their respective owners. Their inclusion is strictly nominative and descriptive for technical interoperability and objective price and benchmark comparison; Ristria is not affiliated with or endorsed by these third parties. If any published figure has changed, please open an issue and we will update the table promptly.

---

## License

MIT © [Alex Genovese](https://github.com/alexgenovese)
