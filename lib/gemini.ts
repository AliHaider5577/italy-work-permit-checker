/**
 * Thin wrapper around Gemini's free-tier REST API. This is the ONLY place
 * that calls an LLM. It never invents legal facts — its one job is turning
 * messy free text into a structured status + job summary, which then goes
 * through the same deterministic rules engine (lib/rules.ts) as before.
 */

import { UserStatus } from "./rules";

const VALID_STATUSES: UserStatus[] = [
  "non_eu_outside_italy",
  "non_eu_no_permit",
  "non_eu_student_valid_permit",
  "non_eu_student_graduating",
  "non_eu_student_graduated",
  "eu_citizen",
];

export interface ExtractionResult {
  status: UserStatus;
  confidence: "high" | "low";
  job_summary: string;
}

export class GeminiNotConfiguredError extends Error {
  constructor() {
    super("GEMINI_API_KEY is not set.");
    this.name = "GeminiNotConfiguredError";
  }
}

const SYSTEM_PROMPT = `You classify a person's immigration/work situation in Italy into
exactly one of these status codes, based on free text they write about
themselves and (optionally) a job posting they paste:

- non_eu_outside_italy: non-EU citizen, currently outside Italy, no job offer yet
- non_eu_no_permit: non-EU citizen, currently in Italy, no residence permit
- non_eu_student_valid_permit: non-EU citizen, holds a valid student permit
- non_eu_student_graduating: non-EU citizen, student, graduating soon (not yet graduated)
- non_eu_student_graduated: non-EU citizen, already graduated from an Italian university
- eu_citizen: EU citizen (no work permit needed)

Rules:
- Pick exactly one status from the list above. Never invent a new status.
- If the text is ambiguous, pick your best guess and set confidence to "low".
- Summarize any job posting details (role, salary, sector) in one sentence,
  or leave job_summary empty if none was given.
- Respond with ONLY a JSON object, no prose: {"status": "...", "confidence": "high"|"low", "job_summary": "..."}`;

export async function extractSituation(freeText: string): Promise<ExtractionResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new GeminiNotConfiguredError();

  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ parts: [{ text: freeText }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json" },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${body}`);
  }

  const data = await res.json();
  const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
  const parsed = JSON.parse(raw);

  if (!VALID_STATUSES.includes(parsed.status)) {
    throw new Error(`Gemini returned an invalid status: ${parsed.status}`);
  }

  return {
    status: parsed.status,
    confidence: parsed.confidence === "high" ? "high" : "low",
    job_summary: typeof parsed.job_summary === "string" ? parsed.job_summary : "",
  };
}
