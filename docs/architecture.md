# Architecture

```
status (dropdown, later: free text) ──▶ POST /api/check ──▶ rules engine (lib/rules.ts)
                                                                    │
                                                        reads data/rules.yaml
                                                                    │
                                                    returns matching pathways,
                                                    each with name, summary,
                                                    red flags, source + date
                                                                    │
                                                        bilingual UI renders it
```

## Why no AI in the core matching logic

Immigration rules are exactly the kind of fact an LLM will confidently get
wrong: quotas change annually, salary thresholds move with ISTAT data, and
even secondary legal-advice sites disagree on current figures (see the EU
Blue Card entry in `data/rules.yaml` — sources from different months cite
different thresholds). An LLM asked "what's the Blue Card salary threshold
in Italy" will give a fluent, confident, possibly-wrong answer.

So the actual facts live in `data/rules.yaml`, a file a human (or an LLM
under supervision) edits deliberately, with every entry citing a source URL
and a `last_verified` date. The matching logic in `lib/rules.ts` is plain
TypeScript — no API call, nothing to hallucinate, free to run.

## Where AI fits (roadmap, not yet built)

The natural next layer: instead of picking your status from a dropdown, you
paste a job posting and a free-text description of your situation. An LLM
call (Gemini's free tier) would:
1. Extract structured fields (salary, contract type, sector) from the job text
2. Map your free-text situation to one of the `UserStatus` values
3. Hand both to the *same* deterministic rules engine above

The AI's job is understanding messy input and writing a friendly
explanation — never inventing the legal facts themselves. Any explanation
layer should always restate the source + date from the matched pathway, not
paraphrase away the citation.

## Data maintenance

Quotas and thresholds change at least annually. Each pathway's
`last_verified` date is the signal for when to re-check. A GitHub Action
that opens an issue when any `last_verified` date is more than ~10 months
old would be a good contribution.
