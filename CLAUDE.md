# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**한화 AI 인력사무소** — A natural language BI web app where a "boss" (editor agent) assigns questions to 5 AI employees (researcher agents) who analyze insurance/investment CSV data via Gemini API. The UI has a B-grade Korean humor theme ("대빵이 직원들에게 일 시키기").

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start Express server at http://localhost:3000
npm start            # Same as dev
```

Environment: `GEMINI_API_KEY` in `.env` (see `.env.example`).

## Architecture

### Backend Pipeline: Planner → Researchers → Editor

All orchestrated via SSE streaming (`POST /api/query-stream`):

1. **Planner** (`api/lib/planner.js`) — Gemini call that routes the question to 1-4 relevant researchers and generates sub-queries. Handles refusals (future predictions, subjective opinions).
2. **Researchers** (`api/researchers/*.js`) — 4 real + 1 fake:
   - `product.js` → `products_catalog.csv`
   - `policy.js` → `customer_profiles` + `policy_headers` + `policy_coverages`
   - `loss-ratio.js` → `loss_ratio_timeseries.csv`
   - `investment.js` → 6 investment CSVs
   - `lazy.js` → Pre-written funny responses (no API call, always included)
3. **Editor** (`api/lib/editor.js`) — Synthesizes researcher results into final answer with chart recommendation and citations. Excludes lazy researcher results.

### Key Backend Modules

- `api/lib/gemini.js` — Gemini 2.5 Flash wrapper. Uses `responseMimeType: 'application/json'` for structured output. Includes JSON repair for truncated responses.
- `api/lib/csv-loader.js` — PapaParse-based CSV loader with in-memory caching. Data lives in `.data/` directory.
- `api/lib/researcher.js` — Shared researcher executor. Truncates large CSVs (>100 rows → first 50 + last 10) for token efficiency.
- `api/prompts/*.txt` — Korean system prompts with fixed JSON output schemas.

### Rate Limiting Strategy

Gemini free tier: 5 RPM for gemini-2.5-flash. Real researchers run **sequentially** with 1.5s delay between calls. Lazy researcher runs in parallel (no API cost). The planner call counts as 1, each real researcher as 1, editor as 1.

### SSE Event Protocol

Events sent to frontend: `status`, `plan`, `refused`, `researcher_start`, `researcher_skip`, `researcher_done`, `researcher_error`, `editor_start`, `editor_done`, `done`, `error`.

### Frontend

Vanilla JS (no framework) served as static files from `public/`:
- `js/api.js` — SSE streaming client using `fetch` + `ReadableStream`
- `js/cards.js` — 5 employee card management with simulated console logs
- `js/app.js` — Main orchestrator connecting SSE events to UI
- `js/answer.js` — Editor result rendering with `marked.js` for markdown
- `js/chart.js` — Chart.js wrapper with dark neon color palette

### JSON Schemas (enforced by prompts)

- **Planner**: `{ refuse, refuse_reason, researchers[], sub_queries{}, intent }`
- **Researcher**: `{ status, summary, details, key_metrics[], relevant_rows[], chart_suggestion }`
- **Editor**: `{ answer, chart{ type, title, labels, datasets }, citations[], confidence }`

## Conventions

- All UI text and prompts are in **Korean**
- B-grade humor theme: employees have comedic personalities (규정충, 투자충, 일하기 싫은 직원)
- CSV data is in `.data/` (not `data/` — note the dot prefix)
- The legacy non-streaming endpoint `POST /api/query` still exists but the frontend uses `/api/query-stream`
