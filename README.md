# Italy Work Permit Checker — "Can I legally work here?"

[![Live demo](https://img.shields.io/badge/demo-live-brightgreen)](https://italy-work-permit-checker.vercel.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![Tests](https://github.com/AliHaider5577/italy-work-permit-checker/actions/workflows/ci.yml/badge.svg)](https://github.com/AliHaider5577/italy-work-permit-checker/actions/workflows/ci.yml)

**An open-source Italy work-permit and visa-pathway checker for international job seekers: describe your situation in plain English or Italian, get back the legal pathways that could actually apply to you — grounded in cited official sources, not AI guesswork.**

🔗 **[Try it live](https://italy-work-permit-checker.vercel.app)**

Every other "visa sponsorship" tool online is built for the US H1B system. Nothing I could find does this for Italy/EU immigration specifically — and general Italian-bureaucracy chatbots are built for migrants and asylum seekers in general, not for people trying to convert a job offer into legal work status in Italy.

Built by an international graduate of an Italian university, navigating exactly this.

## Supported pathways

The rules engine currently covers these Italy work-permit and visa routes for non-EU citizens:

- **Decreto Flussi** (subordinate employment quota decree)
- **EU Blue Card** (highly-skilled non-EU worker permit)
- **Attesa Occupazione** (post-graduation job-search permit for non-EU graduates of Italian universities)
- **Student-to-subordinate-employment permit conversion** (for non-EU students with a valid study permit)

Each pathway in [`data/rules.yaml`](data/rules.yaml) carries an official source URL and a verification date — see [`docs/architecture.md`](docs/architecture.md) for why that matters.

## How it works

The legal answer always comes from a **deterministic rules engine** — never from an LLM guessing.

```
your status ──▶ rules engine (data/rules.yaml) ──▶ matching pathways + sources + disclaimer
```

An **optional AI layer (Gemini)** sits in front of this, purely to make the input easier: instead of picking your status from a dropdown, you can paste a free-text description of your situation (in English or Italian) and it classifies you into the right category automatically. If it isn't confident, it says so and points you to the dropdown instead. The AI never invents legal facts — it only decides which existing category you fall into; the rules engine does the rest.

```
free text ──▶ Gemini (classifies into a known status) ──▶ same rules engine as above
```

The dropdown always works with zero setup, no API key, no network call. The AI text box only works if a Gemini key is configured (see below) — without one it shows a friendly message and the dropdown still works.

## Quickstart

```bash
git clone https://github.com/<your-username>/italy-work-permit-checker.git
cd italy-work-permit-checker
npm install
npm run dev
```

Open http://localhost:3000. Toggle EN/IT, pick your situation from the dropdown, see your pathways — no setup needed for this part.

Run the data tests:
```bash
npm test
```

### Enabling the AI free-text layer (optional, BYOK)

This is **bring-your-own-key**: each person who runs this app (locally or on their own deployment) uses their own free Gemini API key. No key is bundled, and the hosted demo at [italy-work-permit-checker.vercel.app](https://italy-work-permit-checker.vercel.app) currently runs **without** one too, so its AI text box is off — the dropdown still works there.

1. Get a free key at [aistudio.google.com](https://aistudio.google.com) → "Get API key".
2. In the project root, create a file named `.env.local` (already gitignored, never committed):
   ```
   GEMINI_API_KEY=your_key_here
   ```
3. Optional: override the model (defaults to `gemini-3.8-flash`):
   ```
   GEMINI_MODEL=gemini-3.8-flash
   ```
4. Restart `npm run dev`. The free-text box will now classify your input.

## Deploy

Free on Vercel:
```bash
npx vercel
```

To enable the AI layer on your own deployment, add `GEMINI_API_KEY` under your Vercel project's **Settings → Environment Variables**, then redeploy. Without it, the deployed app still works fully via the dropdown.

## Important

**This is not legal advice.** Immigration rules change — quotas are set annually, salary thresholds move with economic data, and even official-adjacent sources disagree on current figures (see the EU Blue Card entry in `data/rules.yaml` for an example). Always verify with a patronato, immigration lawyer, or the Sportello Unico Immigrazione before acting on anything this tool tells you.

## Roadmap

- More pathways: self-employment, family reunification routes, seasonal work
- A yearly data-refresh check against official sources
- Community contributions for pathway data — PRs that add a source and verification date are especially welcome

## License

MIT
