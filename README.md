<div align="center">

# 🥣 Boji · Turn Your AI Into a Self-Hosted Diet & Health Ledger

**Stop paying for yet another calorie-tracking app. Send meal photos to the ChatGPT, Gemini, Claude, or Cursor you already use every day — Boji stores, revises, and visualizes everything in your own SQLite ledger.**

[![Release](https://img.shields.io/github/v/release/Ciward/boji-mcp?style=flat-square&color=426EAE)](https://github.com/Ciward/boji-mcp/releases)
[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP%20%2B%20OAuth%202.1-805975?style=flat-square)](docs/implementation/授权契约.md)
[![Docker](https://img.shields.io/badge/Docker-amd64%20%7C%20arm64-2496ED?style=flat-square)](https://github.com/Ciward/boji-mcp/pkgs/container/boji-mcp)
[![Storage](https://img.shields.io/badge/Storage-Single%20SQLite-2E7D32?style=flat-square)](docs/implementation/API契约.md)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL--3.0-555555?style=flat-square)](LICENSE)
[![Sponsor: TokenLab](https://img.shields.io/badge/Sponsor-TokenLab%20AI%20Gateway-0D1830?style=flat-square)](https://ai.tokenlab.pro/?utm_source=github&utm_medium=badge&utm_campaign=boji-mcp)

[简体中文](README.zh-CN.md) · [Real-World Usage](#-real-world-usage) · [60-Second Quickstart](#-fastest-onboarding-paths) · [AI Clients & Prompt](#-supported-ai-clients--system-prompt) · [Web UI](#-interface-preview) · [Sponsor](#-sponsor)

</div>

---

> **How a single meal flows through Boji:**
> 1. Snap a photo of lunch and send it to ChatGPT / Gemini / Claude.
> 2. Your AI queries your **Personal Food Library** first (reusing verified labels or restaurant baselines) and logs the whole serving with explicit assumptions.
> 3. After eating, say **"I only ate half the rice"** — the AI fetches the existing meal version and updates `consumed_fraction` on the server (multiplied exactly once, zero duplicate meals, full revision history preserved).
> 4. Open the Boji web dashboard to review daily macros, 7-day trends, and Apple Health metrics side-by-side — switch AI hosts anytime without losing your history.

<div align="center">
  <img src="docs/assets/desktop-diary.png" alt="Boji desktop food diary with Apple Health summary" width="76%" />
  <img src="docs/assets/mobile-diary.png" alt="Boji mobile food diary" width="21%" />
</div>

<p align="center">
  <a href="https://ai.tokenlab.pro/?utm_source=github&utm_medium=readme_banner&utm_campaign=boji-mcp" target="_blank">
    <img src="docs/assets/sponsor-tokenlab-en.png" alt="Sponsored by TokenLab — Unified AI API Gateway for GPT, Claude, Gemini & DeepSeek" width="98%" />
  </a>
</p>

---

## ✨ Why Boji Instead of Traditional Calorie Apps?

| Pain Point | Traditional Photo Calorie Apps | **Boji MCP + Web Ledger** |
| --- | --- | --- |
| **Vision accuracy & cost** | Mediocre built-in vision + steep annual subscription | **Uses the frontier multimodal AI you already have** (GPT / Gemini / Claude) to read photos, nutrition labels, and menus |
| **Leftovers & edits** | Creates duplicate meals or forces manual recalculation | Native **whole-serving nutrients × `consumed_fraction`** with **optimistic locking & version history** — say "left half" to revise in place |
| **Compounding accuracy** | Re-guesses the same meal every day | **Personal Food Library** stores your recurring brands, dishes, serving sizes & source URLs; updating a baseline never rewrites past meal snapshots |
| **Honest uncertainty** | Fabricates precise numbers for hidden ingredients | **Unknown stays `null` (never fake `0`)**; every food item records evidence type, confidence tier, and portion notes |
| **True data ownership** | Locked inside a proprietary silo | **Single-file SQLite** (~65 MiB RAM at idle). Connect multiple AI hosts to one ledger; export JSON or run online SQLite backups anytime |

> 📊 **Dogfooded daily for 60+ days**: >92% active-day consistency (~2.6 meals/day), **100% of writes done via AI chat (MCP)**; after building 50+ verified food library entries, **~1 in 3 logged items directly reuses a saved baseline** and **>20% use partial `consumed_fraction` revisions**; ChatGPT, Gemini, and Cursor stay connected concurrently with zero auth drops.

---

## 📸 Real-World Usage

Unedited mobile screenshots from daily production use — across ChatGPT and a personal AI agent connected to the same Boji MCP ledger:

<table>
  <tr>
    <td width="25%" valign="top">
      <img src="docs/assets/usage-before-after-leftovers.jpg" alt="Before and after meal photos automatically deducting leftovers" />
      <p align="center"><strong>Before &amp; After Leftovers</strong><br />Send pre-meal + post-meal photos; AI deducts leftover rice/soup and splits shared dishes automatically.</p>
    </td>
    <td width="25%" valign="top">
      <img src="docs/assets/usage-order-split.jpg" alt="Order receipt plus table photo split for two without double counting" />
      <p align="center"><strong>Receipt + Table Split</strong><br />Send delivery order screenshot + table photo for 2 people; AI splits portions and avoids double-counting.</p>
    </td>
    <td width="25%" valign="top">
      <img src="docs/assets/usage-text-backfill.jpg" alt="One-line text backfill reusing personal food library" />
      <p align="center"><strong>One-Line Backfill</strong><br />Text yesterday's dinner; AI resolves the date, reuses saved Sam's Club baselines, and rolls up the full day.</p>
    </td>
    <td width="25%" valign="top">
      <img src="docs/assets/usage-dinner-advice.jpg" alt="Dinner recommendation combining Apple Health workout burn and Boji intake" />
      <p align="center"><strong>Health + Diet Coaching</strong><br />Ask "What should I eat tonight?" — AI reads Apple Health burn (867 kcal / 76 min) + Boji intake to suggest dinner.</p>
    </td>
  </tr>
</table>

---

## 🚀 Fastest Onboarding Paths

Choose the path that fits you — **from zero to running in 60 seconds**:

### 1. Local 60-Second Tryout (No Server, No Domain)

Great for exploring the UI or connecting local MCP clients like **Cursor / Claude Code / OpenClaw** right away (Boji natively allows loopback HTTP OAuth on `127.0.0.1`).

#### Option A: Single Docker Command (`linux/amd64` & `linux/arm64`)

```sh
docker run -d --name boji \
  -p 127.0.0.1:8787:8787 \
  -e BOJI_ADMIN_PASSWORD="replace-with-at-least-24-chars-secret" \
  -e BOJI_TIMEZONE="UTC" \
  -v boji-data:/data \
  ghcr.io/ciward/boji-mcp:latest
```

#### Option B: Local Node.js 24+ (With Rich 5-Day Demo Dataset)

```sh
git clone https://github.com/Ciward/boji-mcp.git && cd boji-mcp
npm ci && npm run setup && npm run build
# Optional: seed 5 days of demo meals, food library items & sample health metrics
BOJI_DATA_DIR=./data/demo npm run demo
BOJI_DATA_DIR=./data/demo npm start
```

Open **`http://127.0.0.1:8787`** and sign in with `BOJI_ADMIN_PASSWORD`. Open the **AI Connections (`AI 连接`)** tab to copy your MCP endpoint and system prompt in one click, or point local clients directly to **`http://127.0.0.1:8787/mcp`**.

---

### 2. Try Remote ChatGPT / Gemini / Claude Web in 2 Minutes (Zero Domain)

Don't have a VPS or domain yet? Expose your local instance temporarily with Cloudflare Quick Tunnel (no account required):

```sh
# 1. Start a temporary HTTPS tunnel (no Cloudflare account needed)
cloudflared tunnel --url http://127.0.0.1:8787
# Copy the generated https://<random>.trycloudflare.com URL

# 2. Restart Boji with BOJI_PUBLIC_URL set to that URL:
docker rm -f boji 2>/dev/null || true
docker run -d --name boji -p 127.0.0.1:8787:8787 \
  -e BOJI_PUBLIC_URL="https://<random>.trycloudflare.com" \
  -e BOJI_ADMIN_PASSWORD="replace-with-at-least-24-chars-secret" \
  -e BOJI_TIMEZONE="UTC" \
  -v boji-data:/data \
  ghcr.io/ciward/boji-mcp:latest
```

Add `https://<random>.trycloudflare.com/mcp` to ChatGPT, Gemini, or Claude Web using OAuth. *(Note: Quick Tunnel URLs change on restart — use Path 3 for permanent self-hosting.)*

---

### 3. Permanent Self-Hosting (5 Minutes)

All you need is a Linux host (512 MiB+ RAM) and an HTTPS domain.

#### Option A: One-Sentence AI Agent Deployment

Give this prompt to any terminal-capable AI agent (Claude Code / Codex / Cursor / OpenClaw), replacing the two placeholders:

> Follow https://github.com/Ciward/boji-mcp README to deploy Boji on my server `<SSH alias or host>` using Docker Compose at `<https://your-domain>`, verify `/healthz`, OAuth discovery, and unauthenticated `POST /mcp` returning `401`, then return my web URL, where to securely read the admin password on the server, the full `/mcp` URL, and the first client verification prompt.

<details>
<summary>📋 Standard Execution Checklist for Deployment Agents</summary>

1. Verify target host, persistent storage, port availability, and HTTPS ingress. If an existing Boji instance is present, back up SQLite first and preserve the existing password and data directory.
2. Deploy with root [compose.yaml](compose.yaml) (defaults to prebuilt multi-arch `ghcr.io/ciward/boji-mcp:latest`; use `--build` to build locally). Create a `0600` env file with `BOJI_PUBLIC_URL` (exact HTTPS origin, no trailing slash), `BOJI_TIMEZONE`, and a 24+ char `BOJI_ADMIN_PASSWORD` (`openssl rand -hex 32` written directly to file — **never print the password in chat**). Ensure the host data directory is writable by UID `1000`.
3. Reverse-proxy all paths to `127.0.0.1:8787` while preserving the original `Host` header (or use [compose.tunnel.yaml](compose.tunnel.yaml) for Cloudflare Tunnel).
4. Verify: public `GET /healthz` returns `ok: true`; `/.well-known/oauth-authorization-server` has `issuer` matching the public origin; `/.well-known/oauth-protected-resource/mcp` points to public `/mcp`; unauthenticated `POST /mcp` returns `401`.
5. Deliver the web URL, `/mcp` URL, server path to `.env`, and the verification prompt below.

</details>

#### Option B: 3-Step Docker Compose

```sh
git clone https://github.com/Ciward/boji-mcp.git /opt/boji && cd /opt/boji
sudo install -d -m 0700 -o 1000 -g 1000 /var/lib/boji
sudo install -d -m 0700 /etc/boji

(umask 077; set -C; {
  echo 'BOJI_PUBLIC_URL=https://boji.example.org'
  echo 'BOJI_TIMEZONE=UTC'
  echo 'BOJI_DATA_PATH=/var/lib/boji'
  echo 'BOJI_ENV_FILE=/etc/boji/instance.env'
  echo 'COMPOSE_PROJECT_NAME=boji'
  printf 'BOJI_ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 32)"
} > /etc/boji/instance.env)

docker compose --env-file /etc/boji/instance.env up -d
curl -fsS http://127.0.0.1:8787/healthz
```

Reverse-proxy all paths on `https://boji.example.org` to `http://127.0.0.1:8787` while preserving the original `Host` header (or pair with [compose.tunnel.yaml](compose.tunnel.yaml) for zero-public-IP Cloudflare Tunnel).

---

## 🤖 Supported AI Clients & System Prompt

Boji implements standard **MCP Streamable HTTP + OAuth 2.1 (PKCE S256 + Dynamic Client Registration)** with permanent, stable refresh tokens and per-client revocation directly from the web dashboard.

| AI Client | MCP Endpoint | OAuth Method | Status |
| --- | --- | --- | --- |
| **ChatGPT (Web / Mobile)** | `https://<your-domain>/mcp` | OAuth (DCR `none`) | ✅ Battle-tested |
| **Gemini (Connected Apps)** | `https://<your-domain>/mcp` | OAuth (`client_secret_post` + `health.full`) | ✅ Battle-tested |
| **Cursor / IDE Agents** | `https://<your-domain>/mcp` or `http://127.0.0.1:8787/mcp` | OAuth (DCR `none`) | ✅ Battle-tested |
| **Claude (Remote Custom Connector)** | `https://<your-domain>/mcp` | OAuth 2.1 + PKCE | 🟡 Spec-compatible |
| **OpenClaw / Other MCP Hosts** | HTTPS or loopback `/mcp` | OAuth 2.1 + PKCE | 🟡 Spec-compatible |

### 1. First Verification Prompt After Connecting

```text
Call boji_get_context to tell me the ledger's local date and timezone, then list today's meals read-only.
```

### 2. Recommended System Prompt (ChatGPT Project / Claude Project / Gemini Gem)

```text
You are my Boji diet and health logging assistant. Before logging any meal, call boji_get_context for the current date and timezone, then call boji_search_food_library for each food item.
- Only reuse a food library baseline when brand/restaurant, variant, and serving size match; scale nutrients to the full served portion and include food_library_ref {id, version}. Never pre-multiply consumed_fraction (the server multiplies it once).
- If no match exists, look up official labels or restaurant menus when available and save verified baselines with source_urls and verified_at. Use null for unknown nutrients (never 0), and never label photo estimates as official values.
- For multi-angle photos or post-meal leftovers ("I ate half the rice"), read the existing meal version first and call boji_update_meal instead of creating a duplicate meal.
- Only confirm a save after receiving persisted:true, and briefly summarize calories, protein, key assumptions, and missing fields.
```

### 3. Sync Apple Health through Grok Bot

If Grok Bot already has access to your health data and a Boji MCP connection, use the [Chinese sync prompt and sample JSON](docs/implementation/Grok-Bot-健康同步.md). Group daily metrics, workouts and sleep by the ledger’s timezone, send up to 31 days per call to `boji_upsert_health_batch`, then read back the daily summaries. Boji OAuth grants access to the ledger only. Device permissions are separate.

---

## 🖼️ Interface Preview

<table>
  <tr>
    <td width="50%">
      <img src="docs/assets/desktop-food-library.png" alt="Personal Food Library" />
      <p align="center"><strong>Personal Food Library</strong>: verified baselines, source links &amp; version history</p>
    </td>
    <td width="50%">
      <img src="docs/assets/desktop-connections.png" alt="AI Connections & OAuth Grants" />
      <p align="center"><strong>AI Connections</strong>: one-click MCP URL &amp; prompt copy, per-client grant revocation</p>
    </td>
  </tr>
</table>

---

## 🏗️ Architecture & Capabilities

```mermaid
flowchart LR
    AI["ChatGPT / Gemini / Claude / Cursor"] -- "MCP (Streamable HTTP + OAuth 2.1)" --> Server["Boji Monolith\nNode.js + Express"]
    Web["Mobile / Desktop Browser"] -- "Cookie + CSRF" --> Server
    Health["Apple Health XML / Health Auto Export / Incremental JSON"] -- "Import / Bearer Ingest" --> Server
    Server --> Store["Single SQLite Ledger\nMeals · Revisions · Food Library · Health · OAuth"]
```

- **17 structured MCP tools** cover context, meal and food library management, health batch writes, source status, daily summaries and 1–90 day trends. All writes use idempotency keys. Changes to meals and food library entries also check record versions.
- **Apple Health Support**: XXE-hardened streaming CLI import for large `export.xml` archives (with Apple Watch / iPhone overlap deduplication), plus bearer-token HTTP ingest for **Health Auto Export** (steps, active/basal energy, weight, sleep).
- **Explicit Boundaries**: single-user self-hosted ledger; zero built-in LLM API calls; does not store raw meal photos; not a medical or diagnostic tool.

---

## 🛠️ Backup, Import & Development

- **Consistent Online SQLite Backup**: `npm run backup -- /secure/backup-dir` (safely captures WAL & OAuth grants; store with `0600` permissions and schedule weekly compressed backups).
- **Large Apple Health XML Import (>20 MiB)**: run directly on the host via `npm run import:health -- --file /path/export.xml --database /var/lib/boji/boji.sqlite --source SOURCE_UUID --timezone UTC`.
- **Local Development & Tests**: `npm run check`, `npm test`, `npm run build`.

---

## 💛 Sponsor

Boji is sponsored by **[TokenLab AI API Gateway](https://ai.tokenlab.pro/?utm_source=github&utm_medium=readme_sponsor&utm_campaign=boji-mcp)**.

Boji itself makes zero LLM API calls — if you use **OpenClaw, Claude Code, Cursor, Cherry Studio**, or any custom-API MCP agent to deploy Boji and analyze meal photos, **TokenLab** gives you one unified gateway:

- **OpenAI & Claude-compatible API**: Access **GPT, Claude, Gemini, DeepSeek, Kimi, GLM**, and GPT image generation through a single key and dashboard.
- **Transparent pay-as-you-go pricing**: Public recharge rate of **¥1 RMB = $1 API credit** with unified usage & key management.
- **Visit**: [https://ai.tokenlab.pro](https://ai.tokenlab.pro/?utm_source=github&utm_medium=readme_sponsor&utm_campaign=boji-mcp) *(independent API gateway service, not affiliated with model vendors)*.

---

## 📄 License

Licensed under **[GNU Affero General Public License v3.0 (AGPL-3.0)](LICENSE)** — free to self-host, modify, and contribute; network deployments of modified versions must share their source changes under AGPL-3.0.

## 📚 Documentation (Chinese)

- [中文 README](README.zh-CN.md) · [项目详解](docs/项目详解.md)
- [Deployment, OAuth Setup & Rollback](docs/implementation/接入与部署.md)
- [API & Data Model Contract](docs/implementation/API契约.md) · [OAuth 2.1 Auth Contract](docs/implementation/授权契约.md)
- [Personal Food Library](docs/implementation/个性化食物库.md) · [Health Data Ingest Contract](docs/implementation/健康接入契约.md)
