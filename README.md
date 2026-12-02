# Ristria (`@ristria/mcp` and the `ristria` CLI)

Web search, page extraction, site mapping, crawling and multi-step research for AI agents, over MCP, a command line
or a REST API.

- Search results are read from a search engine in a real browser and keep the search engine's order, with a second
  source when the browser does not answer.
- Extraction returns clean Markdown from HTML, PDF and `llms.txt`.
- `research` runs several searches and returns ranked, cited sources with their passages. There is no LLM in the
  service: it never writes a report for you, your agent does.

Website: [ristria.com](https://ristria.com) · Docs: [ristria.com/docs](https://ristria.com/docs) · Pricing:
[ristria.com/pricing](https://ristria.com/pricing) · Benchmarks: [ristria.com/benchmarks](https://ristria.com/benchmarks)

## Get an API key

1. Sign up at [ristria.com/sign-up](https://ristria.com/sign-up) (GitHub, Google or email; the email must be verified).
2. Create a key at [app.ristria.com/keys](https://app.ristria.com/keys). It is shown once: copy it right away.

The **Free plan** gives 1,500 credits a month; a card check unlocks them, with no charge. Every key belongs to a registered account: there are no
anonymous keys.

## 1. Connect your agent

Copy this prompt, replace `<your key>` with your API key, and paste it into your agent's chat. The agent adds Ristria
to its own settings.

```text
Connect Ristria to yourself as an MCP server, for all my projects.

- Ristria is a hosted MCP server: https://api.ristria.com/mcp (Streamable HTTP).
- It needs the header "Authorization: Bearer <your key>".
- Name the server "ristria".
- If you cannot connect to remote MCP servers, use the local server instead: the command
  "npx -y @ristria/mcp" with the environment variable RISTRIA_API_KEY set to the same key.

When you are done, tell me whether I need to restart you. After the restart, check that the "web_search" tool
is listed and run one test search.
```

| Agent | Where to paste the prompt | Restart |
| :--- | :--- | :--- |
| Claude Code | the chat in your terminal | start a new session |
| Codex CLI | the chat in your terminal | start a new session |
| OpenCode | the chat in your terminal | restart OpenCode |
| Cursor | the Agent chat | reload the window |
| Windsurf | the Cascade chat | reload the window |
| Cline, Roo Code | the chat in VS Code | none |
| Pi | the chat in your terminal | start a new session |

Then ask your agent something current, for example "What changed in the latest Node.js release? Use Ristria."
The prompt puts your key into your agent's configuration file on your computer. Treat that file like a password.

<details>
<summary>Manual setup: configuration for each client</summary>

#### Hosted server (recommended, nothing to install)

`https://api.ristria.com/mcp`, Streamable HTTP, with `Authorization: Bearer <key>`. Clients that cannot send headers
can put the key in the path: `https://api.ristria.com/mcp/<key>` (treat that URL like a password).

| Client | Setup |
| :--- | :--- |
| Claude Code | `claude mcp add --transport http --header "Authorization: Bearer <key>" ristria https://api.ristria.com/mcp` |
| Cursor | `~/.cursor/mcp.json`: `{ "mcpServers": { "ristria": { "url": "https://api.ristria.com/mcp", "headers": { "Authorization": "Bearer <key>" } } } }` |
| OpenAI Codex CLI | `~/.codex/config.toml`: `[mcp_servers.ristria]` with `url = "https://api.ristria.com/mcp"` and `bearer_token_env_var = "RISTRIA_API_KEY"` |
| OpenCode | `~/.config/opencode/opencode.json`, see below |
| Pi | `~/.pi/agent/mcp-adapter.json`: `{ "mcpServers": { "ristria": { "url": "https://api.ristria.com/mcp", "headers": { "Authorization": "Bearer <key>" }, "directTools": true } } }`; the tools show up as `ristria_search`, `ristria_map`, … |
| Windsurf | `~/.codeium/windsurf/mcp_config.json`: `{ "mcpServers": { "ristria": { "serverUrl": "https://api.ristria.com/mcp/<key>" } } }` |
| n8n (MCP Client Tool node) | Transport HTTP Streamable, endpoint `https://api.ristria.com/mcp`, Bearer auth with the key |

OpenCode:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "ristria": {
      "type": "remote",
      "url": "https://api.ristria.com/mcp",
      "enabled": true,
      "headers": { "Authorization": "Bearer <key>" }
    }
  }
}
```

#### Local stdio server (for clients without remote MCP)

`npx -y @ristria/mcp` starts a local stdio MCP server that forwards every request to `https://api.ristria.com/mcp`
with your key. The tools, their parameters and descriptions are the hosted server's own, so they are always current.

Claude Desktop (`claude_desktop_config.json`), Cline and Roo Code (`cline_mcp_settings.json`):

```json
{
  "mcpServers": {
    "ristria": {
      "command": "npx",
      "args": ["-y", "@ristria/mcp"],
      "env": { "RISTRIA_API_KEY": "<key>" }
    }
  }
}
```

| Variable | Meaning |
| :--- | :--- |
| `RISTRIA_API_KEY` | Your API key (required). |
| `RISTRIA_MCP_URL` | MCP endpoint, default `https://api.ristria.com/mcp`. |
| `RISTRIA_API_URL` | API base URL, default `https://api.ristria.com`; the MCP endpoint is its `/mcp` when `RISTRIA_MCP_URL` is not set. |

</details>

## 2. Tools and credits

| MCP tool | What it does | Credits |
| :--- | :--- | :--- |
| `web_search` | The same search with its defaults: `query`, `intent`, `limit` and `time_range` only, for agents that see a short tool list | 1 |
| `search` | Web search with ranked passages; options for news, time range, domains, `max_tokens` packing | 1, plus add-ons (extra pages, verticals) |
| `extract` | Clean Markdown from a URL (HTML, PDF, `llms.txt`) | 1 |
| `extract_batch` | Several URLs at once | 2 up to 10 URLs, then +1 every 5 URLs |
| `map` | The URLs of a site, from robots, sitemaps and links | 1 |
| `crawl` | Map a site and extract its pages | 5 |
| `find_similar` | Pages similar to a URL | 1 |
| `research` | Several searches fused into cited sources and passages | 3 (`mini`), 5 (`pro`) |
| `content_gap` | Domain diversity of a results page | 1 |

Pass `intent` on `search`, `web_search` and `research`: one sentence on what you need and what you will do with it.

### Which tool agents pick

Measured on 2026-11-09 with plain requests that name no tool, 10 per agent:

| Request | Tool | Claude Code | Pi (Gemini 3.8 Flash) | OpenCode (Qwen 3.5) |
| :--- | :--- | :--- | :--- | :--- |
| A fact, docs, an error | `web_search` / `search` | yes | yes | usually its built-in `websearch` |
| Read a given URL | `extract` | yes | yes | its built-in `webfetch` |
| Compare options | `research` | yes | rarely | rarely |
| List a site's pages | `map` | yes | yes | its built-in `webfetch` |
| Sites like a URL | `find_similar` | yes | yes | sometimes |
| News, "this week/month" | `search` with `time_range` | yes | yes | its built-in `websearch` |

With OpenCode and many MCP servers enabled, Ristria often does not make the short tool list OpenCode shows the model,
and the built-in web search wins. Name Ristria in the prompt or in `AGENTS.md` ("use the Ristria tools for web
search"), or deny the built-in web tools: `"permission": { "websearch": "deny", "webfetch": "deny" }`.

For comparisons, ask for `research` by name when the agent does not pick it: one call returns the sources of several
searches, instead of many separate searches.

Only successful requests are charged. Full price list and add-ons: [ristria.com/pricing](https://ristria.com/pricing).

**Renamed in 2.0 (2026-11-06).** The tools used to be called `growth_search_cascade`, `growth_extract_content`,
`growth_extract_batch`, `growth_map`, `growth_crawl`, `growth_find_similar`, `growth_research`,
`growth_analyze_content_gap`. The hosted server still accepts the old names for a transition period; update
allowlists and prompts that name them (in Claude Code, `mcp__ristria__growth_search_cascade` becomes
`mcp__ristria__search`).

## 3. Command line

The `ristria` command calls the REST API and prints JSON, with no MCP schemas in the agent's context. Useful from
shell-based agents (Aider, OpenHands, SWE-agent) and CI scripts.

```bash
export RISTRIA_API_KEY="<key>"
npx -p @ristria/mcp ristria search "python asyncio TaskGroup" --limit 5 --max-tokens 1500
npx -p @ristria/mcp ristria research "MCP authorization" --depth mini
npx -p @ristria/mcp ristria extract https://docs.python.org/3/library/asyncio-task.html --max-chars 8000
npx -p @ristria/mcp ristria map https://docs.python.org/3/library/ --limit 50
npx -p @ristria/mcp ristria crawl https://docs.python.org/3/library/asyncio.html --limit 10
npx -p @ristria/mcp ristria similar https://docs.python.org/3/library/asyncio-task.html
npx -p @ristria/mcp ristria scientific "retrieval augmented generation evaluation"
npx -p @ristria/mcp ristria cost --searches 20000 --extracts 5000 --research 200   # offline estimate, free
```

`ristria help` lists every command and flag. Errors go to stderr as JSON with exit code 1.

## 4. Plans and limits

Price list of 2026-11-30. Values in force: `GET https://api.ristria.com/v1/plans`.

| Plan | Price | Credits a month | Operations a minute (standard / heavy) | In parallel |
| :--- | :--- | :--- | :--- | :--- |
| Free | $0, card check (no charge) | 1,500 | 20 / 3 | 2 |
| Starter | $29 | 8,000 | 60 / 10 | 5 |
| Team | $75 | 20,000 | 150 / 25 | 10 |
| Scale | $225 | 60,000 | 300 / 50 | 20 |

- Heavy operations are `crawl`, `research` and `extract_batch`.
- There is no overage. When the credits run out, requests get HTTP 402 until the next month. Team and Scale can also
  buy credit packs: 5,000 credits for $30 or 25,000 for $150, valid 12 months.
- Free runs the same pipeline as the paid plans, with the same answer quality, at a lower priority: when the search
  capacity is busy it waits longer.

## 5. Upgrading from 1.x

- Tool names: see §2.
- `npx -y @ristria/mcp` no longer defines its own tools. It forwards to the hosted server, so it offers exactly what
  `https://api.ristria.com/mcp` offers (`growth_scientific` is gone from MCP; use `ristria scientific` or
  `POST /v1/scientific`).
- Old `STRATA_API_KEY` and `STRATA_API_URL` variables still work as fallbacks.

## Ristria, Tavily, Exa and Firecrawl

List prices read on 2026-12-01 from each provider's pricing page, in USD, without enterprise contracts. Prices change:
check the providers' pages before you decide.

| | Ristria | Tavily | Exa | Firecrawl |
| :--- | :--- | :--- | :--- | :--- |
| Free each month | 1,500 credits | 1,000 credits | $10 of usage | 1,000 credits |
| 1,000 searches | $3.63–3.75 (plans) | $8 pay-as-you-go, $5 on the largest plan (basic search) | $4 (lite) to $7 (auto), page contents billed apart | $1.20–7.60 depending on plan (2 credits a search) |
| 1,000 page extractions | $3.63–3.75 | $1.60 pay-as-you-go, $1 on the largest plan | $1 per content type | $0.60–3.80 depending on plan |
| Search results | Search-engine order read in a real browser, with ranked passages of each page | Own ranking with page content | Own neural index | Search results, scraping billed apart |
| MCP server | Hosted, plus `npx @ristria/mcp` | Yes | Yes | Yes |

What Ristria does differently:
- **Hosted in the EU, under the GDPR.** The API and the database run on Google Cloud in the European Union. The service is operated by Growth Marketing srl (Italy), which acts as your processor for API data ([privacy policy](https://ristria.com/privacy)). Search questions go to the search engines without your name or account.
- **Fewer tokens for your agent.** Responses carry ranked passages, not whole pages: 64% fewer tokens than raw results (measured 2026-10-30). On long pages `extract` can return the outline (`toc`) and then one `section`, up to 87% fewer characters.
- **Results in the search engine's order.** The order is not re-ranked by a model.
- **Passages chosen for the agent's `intent`.** You pass one sentence on what you need, and the passages of each page are chosen for it.
- **`research` returns sources and passages, never a written report.** There is no LLM in the service, so your agent writes the answer.
- **No overage.** When the credits run out, requests stop with HTTP 402 instead of a surprise bill.

## Cost comparisons

`ristria cost` compares a workload's monthly cost on Ristria with the list prices that Tavily, Exa and Firecrawl
published (checked in October 2026). Those prices can change; check each provider's pricing page before deciding.

## License

MIT
