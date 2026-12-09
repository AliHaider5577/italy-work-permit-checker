import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export type UserStatus =
  | "non_eu_outside_italy"
  | "non_eu_no_permit"
  | "non_eu_student_valid_permit"
  | "non_eu_student_graduating"
  | "non_eu_student_graduated"
  | "eu_citizen";

export interface Pathway {
  id: string;
  name_en: string;
  name_it: string;
  applies_to_status?: string[];
  summary_en: string;
  summary_it: string;
  red_flags?: string[];
  source: { title: string; url: string; last_verified: string };
  secondary_source?: { title: string; url: string; last_verified: string };
  [key: string]: unknown;
}

interface RulesFile {
  meta: { country: string; disclaimer_en: string; disclaimer_it: string };
  pathways: Pathway[];
}

let cached: RulesFile | null = null;

export function loadRules(): RulesFile {
  if (cached) return cached;
  const filePath = path.join(process.cwd(), "data", "rules.yaml");
  const raw = fs.readFileSync(filePath, "utf8");
  cached = yaml.load(raw) as RulesFile;
  return cached;
}

/**
 * Pure, deterministic matching — no AI call here. Every pathway returned
 * comes straight from the verified data file, never from a model guess.
 */
export function findPathways(status: UserStatus): Pathway[] {
  const rules = loadRules();
  if (status === "eu_citizen") return [];
  return rules.pathways.filter(
    (p) => !p.applies_to_status || p.applies_to_status.includes(status)
  );
}

export function getDisclaimer(lang: "en" | "it") {
  const rules = loadRules();
  return lang === "it" ? rules.meta.disclaimer_it : rules.meta.disclaimer_en;
}
