# ⚔️ Battlecard — Competitive Intelligence in Under 60 Seconds

> Type a competitor name. Get a full sales battlecard. No analysts. No waiting. No BS.

---

## The Problem

Sales reps lose deals not because they don't know their own product — they lose because they don't know the competitor sitting across the table. Competitive intelligence is either locked in a Notion doc that's six months stale, buried in a Slack thread nobody can find, or simply nonexistent at early-stage companies that can't afford a dedicated research team. The result: reps wing it on pricing objections, get blindsided by feature comparisons, and lose deals they should have won. This isn't a training problem. It's an information freshness problem, and it compounds every week a competitor ships something new.

## The Solution

Battlecard is a single-input tool: type a competitor name, get a structured 1-page battlecard in under 60 seconds — fully automated, no human curation required. It pulls live data from the web, normalizes it across eight fixed sections (overview, positioning, pricing, recent launches, customer sentiment, us vs them, objection handlers, and sources), synthesizes it with an LLM, and renders it as both an interactive web view and a downloadable PDF. Every claim is grounded in cited sources scraped at generation time. The card is cached for 24 hours so the second rep who asks gets an instant answer. Built in a single hackathon session, end to end.

## The Approach

The core architectural decision was to treat research and synthesis as a strict pipeline — query planning → parallel search → scraping → LLM synthesis → render — rather than letting the LLM hallucinate its way through a blank prompt. Every other approach we considered (pure LLM with web browsing, manual template filling, RAG over a static corpus) either hallucinated pricing data, went stale immediately, or required human input to be useful. We rejected a conversational interface because sales reps don't want a chatbot — they want a document they can print before a call. We rejected a database of pre-researched competitors because it doesn't scale and goes stale. Groq's inference speed was chosen over OpenAI for sub-10s synthesis on free tier. Firecrawl handles JavaScript-heavy pages that raw fetch can't touch. Puppeteer renders the PDF server-side so the output is identical regardless of the rep's browser or OS.

## What's Next

The single biggest unlock in the next month would be a Slack bot — `/battlecard Stripe` in any channel, card appears in 60 seconds, zero context switching for the rep. After that: a feedback loop where reps can flag incorrect data (bad pricing, wrong HQ) which fine-tunes the synthesis prompt over time, making each card more accurate than the last. Then auto-refresh: monitor competitor websites and G2 pages for changes, invalidate the cache, and ping the sales channel when something material shifts — a pricing change, a new feature launch, a funding round. The end state is a system that makes every rep on the team as competitive-aware as your best researcher, passively, in the background, without anyone having to ask.

---

## Architecture

```
Competitor Name (string)
        ↓
[Query Planner] — generates 8 targeted search strings (one per battlecard section)
        ↓
[Web Research Agent] — parallel Tavily search + Firecrawl scraping
        ↓
[LLM Synthesizer] — single Groq (llama-3.3-70b) call → structured JSON
        ↓
[Renderer] — JSON → HTML battlecard + Puppeteer PDF
        ↓
Output: interactive web UI + downloadable PDF, cached 24h in MongoDB
```

**Stack:** Node.js (ESM) · Express · MongoDB + Mongoose · Groq API (llama-3.3-70b-versatile) · Tavily Search · Firecrawl · Puppeteer · React + Vite · Render (deploy)

---

## How to Run

### Prerequisites
- Node.js 18+
- MongoDB URI (Atlas free tier works)
- API keys: Groq, Tavily, Firecrawl

### Setup

```bash
# Clone
git clone https://github.com/yourusername/battlecard-generator.git
cd battlecard-generator

# Server
cd server
npm install
cp .env.example .env
# Fill in .env with your keys
npm run dev  # runs on :5000

# Client (new terminal)
cd client
npm install
npm run dev  # runs on :3000
```

### Environment Variables

```env
GROQ_API_KEY=your_groq_key
TAVILY_API_KEY=your_tavily_key
FIRECRAWL_API_KEY=your_firecrawl_key
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

### API Endpoints

```
POST /api/generate          → generates battlecard, returns JSON + htmlPreview
GET  /api/generate/pdf      → ?competitor=Stripe → downloads PDF
GET  /api/generate/stream   → SSE stream for live progress updates
GET  /api/health            → health check
```

---

## Deploy to Render

1. Push repo to GitHub
2. Go to [render.com](https://render.com) → New → Blueprint → connect repo
3. Render reads `render.yaml` automatically and deploys two services:
   - `battlecard-api` — Express server
   - `battlecard-client` — React static site
4. Add environment variables in Render dashboard

---

## Project Structure

```
BlostemFinal/
├── server/
│   ├── agent/
│   │   ├── queryPlanner.js      ← hardcoded query templates per section
│   │   ├── researcher.js        ← parallel Tavily search
│   │   ├── scraper.js           ← Firecrawl scraping + citation tracking
│   │   ├── synthesizer.js       ← Groq LLM → structured JSON
│   │   └── orchestrator.js      ← pipeline coordinator + MongoDB cache
│   ├── renderer/
│   │   ├── htmlRenderer.js      ← JSON → self-contained HTML
│   │   ├── pdfRenderer.js       ← Puppeteer PDF generation
│   │   └── battlecard.css       ← print-ready A4 stylesheet
│   ├── routes/
│   │   └── generate.js          ← POST + SSE + PDF endpoints
│   ├── schema/
│   │   ├── battlecardSchema.js  ← 8-section schema definition
│   │   └── Battlecard.model.js  ← Mongoose model
│   └── tests/
│       ├── m1.test.js
│       ├── m2.test.js
│       ├── m3.test.js
│       ├── m4.test.js
│       └── m5.test.js
├── client/
│   └── src/
│       ├── App.jsx
│       ├── api/generate.js
│       └── components/
│           ├── SearchBar.jsx
│           ├── Timer.jsx
│           ├── StatusBar.jsx
│           ├── BattlecardView.jsx
│           ├── DownloadButton.jsx
│           └── Icons.jsx
└── render.yaml
```

---

*Built at hackathon speed. Designed for sales teams that move faster.*
