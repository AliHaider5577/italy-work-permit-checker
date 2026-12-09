import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rulesPath = path.join(__dirname, "..", "data", "rules.yaml");
const rules = yaml.load(fs.readFileSync(rulesPath, "utf8"));

function findPathways(status) {
  if (status === "eu_citizen") return [];
  return rules.pathways.filter(
    (p) => !p.applies_to_status || p.applies_to_status.includes(status)
  );
}

test("every pathway has a source URL and last_verified date", () => {
  for (const p of rules.pathways) {
    assert.ok(p.source?.url, `${p.id} missing source url`);
    assert.ok(p.source?.last_verified, `${p.id} missing last_verified`);
  }
});

test("every pathway has both English and Italian summaries", () => {
  for (const p of rules.pathways) {
    assert.ok(p.summary_en && p.summary_en.length > 10, `${p.id} missing summary_en`);
    assert.ok(p.summary_it && p.summary_it.length > 10, `${p.id} missing summary_it`);
  }
});

test("EU citizens get no pathways (they don't need one)", () => {
  assert.deepEqual(findPathways("eu_citizen"), []);
});

test("a graduating student sees the attesa occupazione pathway", () => {
  const result = findPathways("non_eu_student_graduating");
  const ids = result.map((p) => p.id);
  assert.ok(ids.includes("attesa_occupazione_graduate"));
  assert.ok(ids.includes("eu_blue_card"));
});

test("a student with a valid permit sees the direct conversion pathway", () => {
  const result = findPathways("non_eu_student_valid_permit");
  const ids = result.map((p) => p.id);
  assert.ok(ids.includes("student_to_subordinate_conversion"));
});

test("someone outside Italy sees Decreto Flussi and Blue Card, not student pathways", () => {
  const result = findPathways("non_eu_outside_italy");
  const ids = result.map((p) => p.id);
  assert.ok(ids.includes("decreto_flussi_subordinate"));
  assert.ok(ids.includes("eu_blue_card"));
  assert.ok(!ids.includes("student_to_subordinate_conversion"));
});
