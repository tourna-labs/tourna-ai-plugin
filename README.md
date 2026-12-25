<div align="center">

<a href="https://tourna.io">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/tourna-logo-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="assets/tourna-logo-light.png" />
    <img src="assets/tourna-logo-light.png" alt="Tourna" height="60" />
  </picture>
</a>

<h3>Tourna AI Plugin &amp; Remote MCP Server</h3>

<p>
  <strong>Connect any AI agent to verified local guides, private tours, social activities, and curated attractions on <a href="https://tourna.io">Tourna</a>.</strong><br />
  One command to install &middot; Zero API keys &middot; 100% Read-Only &middot; 9 Languages
</p>

<p>
  <a href="https://tourna.io"><img src="https://img.shields.io/badge/Website-tourna.io-2463EB?style=flat-square" alt="Website tourna.io" /></a>
  <a href="https://modelcontextprotocol.io"><img src="https://img.shields.io/badge/MCP-Streamable%20HTTP-0F172A?style=flat-square" alt="MCP Streamable HTTP" /></a>
  <a href="https://agent-plugins.org/specification"><img src="https://img.shields.io/badge/Agent%20Plugins-v1-2463EB?style=flat-square" alt="Agent Plugins v1" /></a>
  <img src="https://img.shields.io/badge/Auth-None%20(Read--Only)-05825B?style=flat-square" alt="No Auth Required - Read-Only" />
  <a href="https://github.com/tourna-labs/tourna-ai-plugin/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/tourna-labs/tourna-ai-plugin/ci.yml?branch=main&style=flat-square&label=Manifest%20CI" alt="Manifest CI" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-475569?style=flat-square" alt="Apache-2.0 License" /></a>
</p>

<p>
  <a href="#quick-install">Quick Install</a> &middot;
  <a href="#what-you-can-ask">What You Can Ask</a> &middot;
  <a href="#tools">Tools</a> &middot;
  <a href="#architecture">Architecture</a> &middot;
  <a href="#privacy-and-trust">Privacy &amp; Trust</a> &middot;
  <a href="#about-tourna">About Tourna</a> &middot;
  <a href="SECURITY.md">Security</a>
</p>

</div>

---

## Why Tourna for AI Agents?

Modern travelers ask AI assistants for authentic local experiences—not generic lists. **`tourna-travel`** gives any MCP-compatible AI agent direct, read-only access to Tourna's live catalog of vetted local guides, private tours, joinable activities, and destination guides, returning structured options with verified booking links back to [tourna.io](https://tourna.io).

- **Zero setup friction** — Hosted remote MCP endpoint (`https://mcp.tourna.io/mcp`); no local server, no API key, no account sign-in.
- **Strictly read-only & zero PII** — No booking, payment, or account mutations; no personal information is ever required or transmitted.
- **Multi-ecosystem native** — Ships declarative manifests for Antigravity, Claude, Gemini CLI, OpenClaw, Hermes Agent, Cursor, VS Code, Grok, and any MCP Streamable HTTP client.
- **Multilingual by default** — Supports 9 languages (`en`, `zh`, `zh_tw`, `ja`, `ko`, `th`, `ru`, `ar`, `vi`) matching the traveler's language rather than guessing from the destination.

---

## Quick Install

| Client / Agent | Setup |
| --- | --- |
| **Antigravity** | `agy plugin install https://github.com/tourna-labs/tourna-ai-plugin` |
| **Gemini CLI** | `gemini extensions install https://github.com/tourna-labs/tourna-ai-plugin` |
| **OpenClaw** | `openclaw plugins install @tourna-labs/tourna-travel --accept-capabilities && openclaw plugins enable tourna-travel` |
| **Hermes Agent** | `hermes plugins install tourna-labs/tourna-ai-plugin && hermes plugins enable tourna-travel` |
| **Claude Code** | `claude mcp add --transport http tourna https://mcp.tourna.io/mcp` |
| **Claude (Web / Desktop / Mobile)** | **Settings → Connectors → Add custom connector** → `https://mcp.tourna.io/mcp` *(No authentication)* |
| **Grok** | **Connectors → New Connector → Custom** → `https://mcp.tourna.io/mcp` *(No authentication)* |
| **Cursor / VS Code / Any MCP Client** | Add Streamable HTTP server URL: `https://mcp.tourna.io/mcp` |

<details>
<summary><strong>Manual MCP JSON configuration</strong> (Cursor, VS Code, Windsurf, generic MCP clients)</summary>

```json
{
  "mcpServers": {
    "tourna": {
      "type": "http",
      "url": "https://mcp.tourna.io/mcp"
    }
  }
}
```

If your MCP host supports custom skill instructions, include [`skills/tourna-travel/SKILL.md`](skills/tourna-travel/SKILL.md) to enable best-practice query formatting, language handling, and link presentation.

</details>

---

## What You Can Ask

Try natural travel questions in your own language:

| Scenario | Example Prompt |
| --- | --- |
| **Private Tours** | *"Recommend top-rated private island-hopping day tours in Phuket under $150."* |
| **Verified Local Guides** | *"Find a verified Chinese-speaking local guide in Tokyo for a 2-day family trip."* |
| **Local Activities** | *"What local activities or group experiences are open for registration in Bangkok?"* |
| **Curated Attractions** | *"Show me top attractions, visitor tips, curated routes, and local guides in Singapore."* |

> **How results work**
> Your agent calls Tourna's read-only tools, summarizes matching private tours, guides, activities, or attractions with reference USD pricing and highlights, and provides direct `https://tourna.io` links where you can check live availability, message the guide, and book securely.

---

## Tools

All 7 tools are declared **`readOnlyHint: true`** and return both human-readable summaries and structured JSON (`structuredContent`).

| Category | Tool | Capability | Access |
| --- | --- | --- | --- |
| **Tours** | `search_tours` | Search bookable private tours and day trips by city, country, keyword, USD price range, and sort order. | Read-only |
| **Tours** | `get_tour_detail` | Retrieve packages, duration, inclusions, guide summary, and upcoming availability for a tour. | Read-only |
| **Guides** | `search_guides` | Discover verified local guides by city, spoken language, specialty, rating, and booking history. | Read-only |
| **Guides** | `get_guide_profile` | View a verified guide's public profile alongside their bookable tours. | Read-only |
| **Activities** | `search_activities` | Find joinable free and paid local group activities by city, keyword, and schedule. | Read-only |
| **Attractions** | `search_attractions` | Browse Tourna curated destination attractions by city or keyword. | Read-only |
| **Attractions** | `get_attraction_detail` | Read attraction overview, visitor facts, curated route stops, cultural stories, and linked guides. | Read-only |

**Supported Languages:** `English` · `简体中文` · `繁體中文` · `日本語` · `한국어` · `ภาษาไทย` · `Русский` · `العربية` · `Tiếng Việt`

---

## Architecture

```mermaid
flowchart LR
    traveler([Traveler]) -->|Natural language| host

    subgraph host [AI Agent Host]
        model[Model]
        skill[[tourna-travel SKILL.md]]
        skill -.->|Calling & safety rules| model
    end

    model -->|MCP Streamable HTTP| mcp[(mcp.tourna.io/mcp)]
    mcp --> catalog[Tours · Guides · Activities · Attractions]
    catalog -->|Structured results + official links| model
    model -->|Curated recommendations| traveler
    traveler -.->|Live availability, chat & booking| web[tourna.io]
```

This repository contains **zero executable runtime code and zero credentials**—only declarative [Agent Plugins v1](https://agent-plugins.org/specification) manifests, the `tourna-travel` skill specification, and official Tourna brand assets.

---

## Privacy and Trust

| Area | Policy |
| --- | --- |
| **Service Operator** | `https://mcp.tourna.io/mcp`, operated by **Tourna** (Fusioncore Pte. Ltd., Singapore) |
| **Data Sent** | Public search filters only: destination city, country code, keyword, price range, sort order, preferred language, and public catalog IDs |
| **Never Sent** | Account credentials, user names, emails, phone numbers, passport details, addresses, or payment information |
| **Attribution** | Returned `tourna.io` links include standard UTM parameters (`utm_source=tourna_mcp`) so Tourna can measure discovery quality |
| **Fair Use & Rate Limits** | Per-client rate limits protect service availability; on `RATE_LIMITED`, agents should respect `retryAfter` and avoid burst fan-out |
| **Legal** | [Privacy Policy](https://tourna.io/privacy-policy) · [Terms of Service](https://tourna.io/terms-of-service) · [Security Policy](SECURITY.md) |

---

## About Tourna

[**Tourna**](https://tourna.io) is a global travel platform connecting travelers with verified local guides for private tours, authentic local activities, and curated cultural experiences worldwide.

> *Brand note: Tourna (`tourna.io`) is a travel technology platform founded in Singapore and is not affiliated with Tourna tennis grip products. See [tourna.io/brand](https://tourna.io/brand) for official brand information.*

- **Website:** [tourna.io](https://tourna.io) · [Browse Tours](https://tourna.io/tours) · [Find Guides](https://tourna.io/guides) · [Attractions](https://tourna.io/attractions)
- **Mobile App:** [Download for iOS & Android](https://tourna.io/app)
- **For Local Guides:** [Become a Verified Guide](https://tourna.io/become-guide)
- **Community:** [X (@tourna_io)](https://twitter.com/tourna_io) · [Instagram](https://www.instagram.com/tourna_io) · [Facebook](https://www.facebook.com/tourna.io) · [TikTok](https://www.tiktok.com/@tourna_io)

## Support

- **Plugin issues & feature requests:** [GitHub Issues](https://github.com/tourna-labs/tourna-ai-plugin/issues)
- **Security disclosures:** Follow [SECURITY.md](SECURITY.md) *(please do not open public issues)*
- **Traveler & booking support:** [support@tourna.io](mailto:support@tourna.io)

<details>
<summary><strong>Manifest Verification (Maintainers)</strong></summary>

Validate cross-manifest consistency, brand assets, and skill coverage locally:

```bash
node scripts/verify-manifests.mjs
```

</details>

## License & Trademarks

Licensed under the [Apache License 2.0](LICENSE).

This license covers the declarative manifest and documentation files in this repository only. It does not grant any rights to the Tourna name, trademarks, or logo assets, nor does it constitute an SLA for the hosted MCP service at `https://mcp.tourna.io/mcp`.
