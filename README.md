# Ristria (`@ristria/mcp` & `ristria` CLI)

**Multi-layer web search, Hindsight TEMPR token-budget packing (`max_tokens`), deterministic cross-source conflict detection, academic/dataset discovery, serverless PDF parsing, and JS SPA extraction for AI Agents.**

[![License: MIT](https://img.shields.io/badge/License-MIT-0b7a6b.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-0f172a)](https://www.typescriptlang.org/)
[![Node](https://img.shields.io/badge/Node-%3E%3D20-15803d)](https://nodejs.org/)
[![Free Tier](https://img.shields.io/badge/Free_Plan-2%2C500_Credits%2Fmo-d94e1f)](https://ristria.com/pricing)

- **Official Website & Interactive Workbench:** [`https://ristria.com`](https://ristria.com)
- **Live Playground:** [`https://ristria.com/playground`](https://ristria.com/playground)
- **Reproducible Benchmarks:** [`https://ristria.com/benchmarks`](https://ristria.com/benchmarks)
- **Pricing & Cost Calculator:** [`https://ristria.com/pricing`](https://ristria.com/pricing)
- **Developer Documentation:** [`https://ristria.com/docs`](https://ristria.com/docs)

---

## Free Developer Plan Promo — `2,500` Free Search Credits / Month

Every developer and AI agent can start immediately on the **Ristria Free Sandbox Plan (`$0 / month`, no credit card required)**:

- **`2,500` free credits renewed every month** (`1 credit` = `1 search with extracted BM25 passage highlights`, `1 URL/PDF extraction`, `1 site map`, or `1 academic/dataset query`).
- **No `2x` surcharge on passage extraction:** Unlike APIs that charge 2 credits when requesting extracted passages (`search_depth: "advanced"`), Ristria includes URL-aware **Okapi BM25 highlights**, **Hindsight TEMPR `max_tokens` context packing**, and **deterministic Cross-Source Conflict Detection** in **1 flat credit**.
- **Instant 1-command activation** via CLI (`POST /v1/keys/free`) or on [`https://ristria.com/pricing`](https://ristria.com/pricing):

```bash
curl -s -X POST https://api.ristria.com/v1/keys/free \
  -H "Content-Type: application/json" \
  -d '{"label": "github-free-2500"}'
```

> **Agent Self-Onboarding:** Are you an AI coding agent (Claude Code, OpenCode, Cursor, Codex, Windsurf, Cline)? Read [`SKILL.md`](SKILL.md) or [`llms.txt`](llms.txt) to mint your free `2,500`-credit key and execute your first query in one command.

![Ristria 4-Layer Stratigraphic Architecture](assets/architecture-ristria.svg)

---

## 1. How to Connect Ristria to Every Supported AI Agent

Once you have minted your `rs_free_...` key (above or at [`https://ristria.com`](https://ristria.com)), connect your preferred agent using the configuration below.

### 1.1 Claude Code (Anthropic CLI)

**Option A — Plugin Marketplace (1-command install):**
```bash
claude plugin marketplace add alexgenovese/ristria-mcp
claude plugin install ristria-mcp@ristria
```

**Option B — Native MCP Registration (`claude mcp add`):**
```bash
claude mcp add ristria \
  -e RISTRIA_API_KEY="rs_free_YOUR_API_KEY" \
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
env = { RISTRIA_API_KEY = "rs_free_YOUR_API_KEY", RISTRIA_API_URL = "https://api.ristria.com" }
```

---

### 1.3 OpenCode (`~/.config/opencode/opencode.jsonc`)

Add `"ristria"` under `mcp.servers` in `~/.config/opencode/opencode.jsonc`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "ristria": {
        "type": "local",
        "command": ["npx", "-y", "@ristria/mcp"],
        "environment": {
          "RISTRIA_API_KEY": "rs_free_YOUR_API_KEY",
          "RISTRIA_API_URL": "https://api.ristria.com"
        }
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
        "RISTRIA_API_KEY": "rs_free_YOUR_API_KEY",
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
        "RISTRIA_API_KEY": "rs_free_YOUR_API_KEY",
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
        "RISTRIA_API_KEY": "rs_free_YOUR_API_KEY",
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
export RISTRIA_API_KEY="rs_free_YOUR_API_KEY"
export RISTRIA_API_URL="https://api.ristria.com"

# 1. Web Search with Hindsight TEMPR token budget cap (1 credit)
npx -y -p @ristria/mcp ristria search "Python asyncio TaskGroup exception handling" --limit 5 --max-tokens 600 --highlights

# 2. Academic Papers & HuggingFace Datasets Search (1 credit)
npx -y -p @ristria/mcp ristria scientific "Reciprocal Rank Fusion" --mode papers --limit 5

# 3. Extract Clean Markdown from HTML, /llms.txt, arXiv HTML/MathML, or PDF (1 credit)
npx -y -p @ristria/mcp ristria extract "https://docs.python.org/3/library/asyncio-task.html"

# 4. Map Website URL Structure (<sitemapindex> + 4-worker BFS) (1 credit)
npx -y -p @ristria/mcp ristria map "https://modelcontextprotocol.io" --limit 20

# 5. Find Semantically & Structurally Similar Pages (1 credit)
npx -y -p @ristria/mcp ristria similar "https://docs.python.org/3/library/asyncio-task.html" --limit 5

# 6. Local Workload Cost Estimator (0 credits, offline)
npx -y -p @ristria/mcp ristria cost --searches 25000 --extracts 5000 --research 500
```

---

### 1.8 LangChain, LlamaIndex, Mastra, CrewAI & n8n (1-Line Drop-In Tavily Compatibility)

If your agent framework already uses a Tavily client or webhook, point the endpoint URL to `https://api.ristria.com/compat/tavily/search`. It accepts standard Tavily request payloads (`api_key`, `query`, `search_depth`, `max_results`, `include_raw_content`) and returns the compatible JSON schema while charging **1 flat credit** even when `search_depth: "advanced"` is set:

```bash
curl -X POST https://api.ristria.com/compat/tavily/search \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "rs_free_YOUR_API_KEY",
    "query": "Google Search Central robots.txt documentazione italiano",
    "search_depth": "advanced",
    "max_results": 5
  }'
```

---

## 2. Objective Technical & Pricing Comparison (Verified October 2026)

In accordance with European and Italian rules on objective, verifiable comparative information (**EU Directive 2006/114/EC** and **Italian Legislative Decree D.Lgs. 145/2007, Art. 4**), the tables below compare exclusively **verifiable, published pricing parameters, credit accounting rules, and reproducible benchmark metrics** across search and extraction APIs designed for the same AI agent use cases.

### 2.1 Structural Feature & Credit Accounting Comparison

| Verifiable Technical Feature | **Ristria (`@ristria/mcp` v1.5)** | **Tavily Search API** | **Exa AI API** | **Firecrawl API** |
| :--- | :--- | :--- | :--- | :--- |
| **Free Monthly Allowance** | **`2,500` credits / month** (`$0`) | `1,000` credits / month (`$0`) | `$10` initial credit | `500`–`1,000` credits (`$0`) |
| **Search + Passage Highlights Credit Weight** | **`1 credit`** (BM25 + TEMPR highlights included) | `2 credits` (`search_depth: "advanced"`) | `$7.00 / 1,000` neural searches (`1–25` results) | `2 credits` per search with content |
| **Token-Budget Context Packing (`max_tokens`)** | **Built-in** (Hindsight TEMPR best-first packing) | Fixed top-$K$ chunks / character limit | Character limit per result | Full Markdown / character limit |
| **Deterministic Cross-Source Conflict Detection** | **Built-in (`<2 ms`)** — flags Numeric, Date &amp; Polarity contradictions (`conflict_report`) | Not included natively | Not included natively | Not included natively |
| **Academic &amp; AI Dataset Connectors** | **Built-in (`/v1/scientific`)** — OpenAlex (`240M` works), CrossRef, arXiv (with MathML$\to$LaTeX), HuggingFace Datasets | General web index | Academic category filter (`papers`) | General web index |
| **Zero-Token CLI Mode** | **Built-in (`npx -y -p @ristria/mcp ristria ...`)** | Requires MCP or REST wrapper | Requires MCP or REST wrapper | CLI available (`firecrawl`) |

### 2.2 Published Monthly Cost Comparison by Workload (October 2026)

The following table compares the published monthly price required to execute **search queries with extracted passage highlights** (`1 credit` per search on Ristria vs `2 credits` per `advanced` search on Tavily and `2 credits` per search on Firecrawl):

![Monthly Cost Comparison for 100,000 Agent Searches](assets/cost-comparison.svg)

| Monthly Workload (Searches with Extracted Passages) | **Ristria Plan & Published Price** | **Tavily Published Price** (`2 cr/search` on `advanced`) | **Exa AI Published Rate** (`$7 / 1k` searches) | **Firecrawl Published Plan** (`2 cr/search`) | **Calculated Cost Difference (Ristria vs Alternatives)** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **2,500 Searches / mo** | **Free Plan — `$0 / mo`** (`2,500` cr) | `$40 / mo` PAYG (`5,000` cr at `$0.008/cr`) | `$17.50 / mo` | Hobby Plan — `$19 / mo` (`5,000` cr) | **`$0` vs `$17.50–$40 / mo`** |
| **25,000 Searches / mo** | **Starter Plan — `$19 / mo`** (`25,000` cr) | `$250–$400 / mo` (`50,000` cr at `$0.005–$0.008/cr`) | `$175 / mo` | Standard Plan — `$99 / mo` (`100,000` cr) | **`-81%` to `-95%` lower monthly cost** |
| **100,000 Searches / mo** | **Team Plan — `$49 / mo`** (`100,000` cr + `500` Vision OCR pages) | `$1,000–$1,600 / mo` (`200,000` cr) | `$700 / mo` | Growth Plan — `$399 / mo` (`500,000` cr) | **`-88%` to `-96%` lower monthly cost** |
| **400,000 Searches / mo** | **Scale Plan — `$149 / mo`** (`400,000` cr + `2,500` Vision OCR pages) | `$4,000+ / mo` (`800,000` cr) | `$2,800 / mo` | Scale Plan — `$749 / mo` | **`-80%` to `-96%` lower monthly cost** |

*Primary Pricing Sources (verified October 15, 2026):*
- *Tavily API Credit Weighting & Pricing (`basic` = 1 credit, `advanced` = 2 credits, PAYG `$0.008/credit`, subscription tiers): [`docs.tavily.com/documentation/api-credits`](https://docs.tavily.com/documentation/api-credits) and [`tavily.com/#pricing`](https://tavily.com/#pricing).*
- *Exa AI API Pricing (`$7.00 / 1k` searches up to 25 results, `$1.00 / 1k` content pages): [`exa.ai/pricing`](https://exa.ai/pricing).*
- *Firecrawl Pricing & Credit Rules: [`firecrawl.dev/pricing`](https://www.firecrawl.dev/pricing).*

---

## 3. Reproducible E2E Latency & Relevance Benchmarks

All benchmark results below were recorded on **October 15, 2026** from the same test harness and network environment, and are stored with full raw payloads in [`benchmarks/e2e-results.json`](benchmarks/e2e-results.json).

![Live E2E Latency and Multilingual Precision@5 Comparison](assets/latency-and-accuracy.svg)

| Task ID | Disclosed Query & Workload | Tavily MCP (Observed) | Ristria v1.5 (Observed) | Verifiable Technical Observation |
| :--- | :--- | :--- | :--- | :--- |
| **`HTTP`** | **Repeat Agent Query (`POST /v1/search`)**<br>Normalized `SHA-256` L1/L2 `SerpCache` | `1,200+ ms` (billed on repeat call) | **`2 ms`** (`cache_hit: true`, `0` upstream calls) | Canonical query normalization serves identical multi-agent queries from RAM/disk cache. |
| **`s06`** | **Token Budget Packing (`max_tokens: 600`)**<br>`Python asyncio TaskGroup exception handling` | Not supported natively (fixed top-$K$) | **`1,078 ms`** (`docs.python.org` at **#1**, `342 / 600` tokens packed) | Best-first token packing skips oversized chunks to fit concise passages within `max_tokens`. |
| **`s01`** | **Technical Search EN + 3-Page Highlights**<br>`Python asyncio TaskGroup exception handling documentation` | `1,940 ms` (`5/5` relevant, `docs.python.org` at #4) | **`1,926 ms`** (`5/5` relevant, `anyio` #1, `docs.python.org` **#2**) | URL-aware Okapi BM25 (`k1=1.5, b=0.75`) boosts official `docs.*` hosts. |
| **`s02`** | **Academic Paper Search + PDF Extraction**<br>`Reciprocal Rank Fusion Cormack Clarke Buettcher SIGIR 2009` | `1,196 ms` (`5/5` relevant) | **`1,929 ms`** (`5/5` relevant + `64 ms` PDF parse via `unpdf`) | Extracts `9,482` chars from `cormacksigir09-rrf.pdf` without headless browser overhead. |
| **`s03`** | **Multilingual Technical Docs (Italian)**<br>`Google Search Central sitemap robots.txt documentazione italiano` | **`0/5` relevant (`1,709 ms`)**<br>*(Returned 5 entertainment pages matching acronym "TXT")* | **`5/5` relevant (`2,340 ms`)**<br>*(#1 `developers.google.com/.../robots/intro?hl=it`)* | Explicit locale parameters (`gl: "it", hl: "it"`) prevent acronym ambiguity on non-English queries. |
| **`s04`** | **Negative Control (Non-Existent Entity)**<br>`"Velrion QZ-9274" "official documentation"` | `5` unrelated results (`1,462 ms`) | **`0` results (`777 ms`, `status: "empty"`)** | Exact-match verification returns an empty set rather than unrelated pages when an entity does not exist. |
| **`s05`** | **Fresh News Filter (`time_range: "week"`)**<br>`Model Context Protocol AI agents` (`category: "news"`) | N/A | **`747 ms`** (`5/5` dated news articles) | Direct `/news` endpoint with `tbs: qdr:w` freshness window. |

---

## 4. Available MCP Tools & Credit Schedule

| Tool Name | Cloud Endpoint | Credit Weight | Input / Output Summary |
| :--- | :--- | :--- | :--- |
| `growth_search_cascade` | `POST /v1/search` | **1 credit** | Web/News search, Okapi BM25 + Hindsight TEMPR boosts, `max_tokens` packing, and `conflict_report`. |
| `growth_scientific` | `POST /v1/scientific` | **1 credit** | Concurrent academic &amp; dataset search across OpenAlex, CrossRef, arXiv (API + RSS), and HuggingFace Datasets. |
| `growth_extract_content` | `POST /v1/extract` | **1 credit** | Clean Markdown extraction from HTML, `/llms.txt`, arXiv HTML/ar5iv (`MathML` $\to$ LaTeX), and `.pdf` (`unpdf`). |
| `growth_map` | `POST /v1/map` | **1 credit** | Site URL discovery via `/robots.txt`, `/sitemap.xml` (`<sitemapindex>`), and 4-worker concurrent BFS. |
| `growth_find_similar` | `POST /v1/similar` | **1 credit** | Seed URL profiling + lexical cosine + BM25 + Hindsight Entity-Overlap `tanh` scoring. |

---

## 5. Legal & Comparative Methodology Notice (EU Directive 2006/114/EC & D.Lgs. 145/2007)

1. **Objectivity & Verifiability:** All pricing figures, credit weights, and functional capabilities reported in Section 2 are derived from each provider's publicly accessible documentation as of **October 15–16, 2026**. Users can verify current workload calculations at any time using `npx -y -p @ristria/mcp ristria cost` or by inspecting [`src/cost-calculator.ts`](src/cost-calculator.ts).
2. **Workload Scope:** Cost comparisons reflect workloads where the AI agent requests search results together with extracted text passages (`1 credit` on Ristria vs `search_depth: "advanced"` at `2 credits` on Tavily and `2 credits` per search on Firecrawl). For basic snippet-only searches (`search_depth: "basic"`), Tavily charges `1 credit` per request. Enterprise custom volume agreements may differ from published self-serve tiers.
3. **Benchmark Reproducibility:** Latency and relevance figures in Section 3 reflect point-in-time measurements recorded on October 15, 2026 (`benchmarks/e2e-results.json`). Search engine rankings and network latencies vary depending on geographic location, query phrasing, and upstream cache state.
4. **Trademarks:** *Tavily*, *Exa*, *Firecrawl*, *Claude*, *OpenAI*, *Cursor*, and *Windsurf* are trademarks or registered trademarks of their respective owners. Their inclusion is strictly nominative and descriptive for technical interoperability and objective feature comparison; Ristria is not affiliated with or endorsed by these third parties. If any published figure has changed, please open an issue and we will update the table promptly.

---

## License

MIT © [Alex Genovese](https://github.com/alexgenovese)
