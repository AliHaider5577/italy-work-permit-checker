# Can I legally work here?

**An open-source checker for international job seekers in Italy: paste your status, get back the legal pathways that could actually apply to you — in English or Italian — grounded in cited official sources, not AI guesswork.**

Every other "visa sponsorship" tool online is built for the US H1B system. Nothing I could find does this for Italy/EU — and general Italian-bureaucracy chatbots are built for migrants and asylum seekers in general, not specifically for people trying to convert a job offer into legal work status.

Built by an international graduate of an Italian university, navigating exactly this.

## How it works

Your situation is matched against a small set of legal pathways (Decreto Flussi quotas, EU Blue Card, the graduate job-search permit, student-to-work conversion) using a **deterministic rules engine** — not an LLM guessing. Every fact in [`data/rules.yaml`](data/rules.yaml) carries a source URL and a verification date. See [`docs/architecture.md`](docs/architecture.md) for why.

```
your status ──▶ rules engine (data/rules.yaml) ──▶ matching pathways + sources + disclaimer
```

No AI API call happens in this version — it's pure, free, deterministic logic. (An AI explanation layer using Gemini's free tier is the natural next step — see Roadmap.)

## Quickstart

```bash
git clone https://github.com/<your-username>/italy-work-permit-checker.git
cd italy-work-permit-checker
npm install
npm run dev
```

Open http://localhost:3000. Toggle EN/IT, pick your situation, see your pathways.

Run the data tests:
```bash
npm test
```

## Deploy

Free on Vercel:
```bash
npx vercel
```

No environment variables needed for this version — it's pure logic, no API keys.

## Important

**This is not legal advice.** Immigration rules change — quotas are set annually, salary thresholds move with economic data, and even official-adjacent sources disagree on current figures (see the EU Blue Card entry in `data/rules.yaml` for an example). Always verify with a patronato, immigration lawyer, or the Sportello Unico Immigrazione before acting on anything this tool tells you.

## Roadmap

- AI explanation layer (Gemini free tier) to turn a job posting's free text into a status match automatically, instead of a dropdown
- More pathways: self-employment, family reunification routes, seasonal work
- A yearly data-refresh check against official sources
- Community contributions for pathway data — PRs that add a source and verification date are especially welcome

## License

MIT
