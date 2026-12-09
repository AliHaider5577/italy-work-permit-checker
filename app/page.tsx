"use client";

import { useState } from "react";

type Lang = "en" | "it";

const STRINGS: Record<Lang, Record<string, string>> = {
  en: {
    title: "Can I legally work here?",
    subtitle: "Check your realistic path to legal work status in Italy.",
    aiLabel: "Describe your situation in your own words",
    aiPlaceholder: "e.g. I'm finishing my master's degree in Verona this June, non-EU citizen, and I have a job offer from a startup in Milan for €30,000/year...",
    aiButton: "Analyze with AI",
    analyzing: "Analyzing…",
    orDivider: "or pick from a list instead",
    statusLabel: "Your current situation",
    checkButton: "Check my pathway",
    checking: "Checking…",
    sourcesLabel: "Source",
    redFlagsLabel: "Watch out for",
    lowConfidence: "Not fully sure about this match — consider using the dropdown instead for a more reliable result.",
    jobSummaryLabel: "What I understood about the job",
  },
  it: {
    title: "Posso lavorare qui legalmente?",
    subtitle: "Verifica il tuo percorso realistico verso lo status di lavoro legale in Italia.",
    aiLabel: "Descrivi la tua situazione con parole tue",
    aiPlaceholder: "es. Sto finendo il master a Verona a giugno, cittadino extra-UE, e ho un'offerta di lavoro da una startup a Milano da 30.000 euro/anno...",
    aiButton: "Analizza con l'AI",
    analyzing: "Analisi in corso…",
    orDivider: "oppure scegli da un elenco",
    statusLabel: "La tua situazione attuale",
    checkButton: "Verifica il mio percorso",
    checking: "Verifica in corso…",
    sourcesLabel: "Fonte",
    redFlagsLabel: "Attenzione a",
    lowConfidence: "Non sono del tutto sicuro di questa corrispondenza — valuta di usare il menu a tendina per un risultato più affidabile.",
    jobSummaryLabel: "Cosa ho capito del lavoro",
  },
};

const STATUS_OPTIONS: { value: string; en: string; it: string }[] = [
  { value: "non_eu_outside_italy", en: "Non-EU, outside Italy, no offer yet", it: "Extra-UE, fuori dall'Italia, nessuna offerta ancora" },
  { value: "non_eu_no_permit", en: "Non-EU, in Italy, no permit", it: "Extra-UE, in Italia, senza permesso" },
  { value: "non_eu_student_valid_permit", en: "Non-EU student, valid student permit", it: "Studente extra-UE, permesso di studio valido" },
  { value: "non_eu_student_graduating", en: "Non-EU student, graduating soon", it: "Studente extra-UE, in procinto di laurearsi" },
  { value: "non_eu_student_graduated", en: "Non-EU, graduated in Italy", it: "Extra-UE, laureato in Italia" },
  { value: "eu_citizen", en: "EU citizen", it: "Cittadino UE" },
];

interface PathwayResult {
  id: string;
  name: string;
  summary: string;
  red_flags: string[];
  source: { title: string; url: string; last_verified: string };
  secondary_source?: { title: string; url: string; last_verified: string };
}

interface ApiResult {
  pathways: PathwayResult[];
  note?: string;
  disclaimer: string;
  extraction?: { status: string; confidence: "high" | "low"; job_summary: string };
  error?: string;
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [status, setStatus] = useState(STATUS_OPTIONS[0].value);
  const [freeText, setFreeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);

  const t = STRINGS[lang];

  async function handleCheck() {
    setLoading(true);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, lang }),
      });
      setResult(await res.json());
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyze() {
    setAiLoading(true);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: freeText, lang }),
      });
      setResult(await res.json());
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "2rem 1.25rem" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: "1.5rem" }}>
        <button onClick={() => setLang("en")} style={langButtonStyle(lang === "en")}>EN</button>
        <button onClick={() => setLang("it")} style={langButtonStyle(lang === "it")}>IT</button>
      </div>

      <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 4 }}>{t.title}</h1>
      <p style={{ color: "#555", marginBottom: "1.5rem" }}>{t.subtitle}</p>

      <label style={{ display: "block", fontSize: 14, fontWeight: 500, marginBottom: 6 }}>
        {t.aiLabel}
      </label>
      <textarea
        value={freeText}
        onChange={(e) => setFreeText(e.target.value)}
        placeholder={t.aiPlaceholder}
        rows={4}
        style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd", marginBottom: "0.75rem", fontSize: 14, fontFamily: "inherit" }}
      />
      <button
        onClick={handleAnalyze}
        disabled={aiLoading || freeText.trim().length < 5}
        style={primaryButtonStyle}
      >
        {aiLoading ? t.analyzing : t.aiButton}
      </button>

      <p style={{ textAlign: "center", color: "#999", fontSize: 13, margin: "1.25rem 0" }}>
        {t.orDivider}
      </p>

      <label style={{ display: "block", fontSize: 14, fontWeight: 500, marginBottom: 6 }}>
        {t.statusLabel}
      </label>
      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #ddd", marginBottom: "1rem", fontSize: 14 }}
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {lang === "it" ? opt.it : opt.en}
          </option>
        ))}
      </select>

      <button onClick={handleCheck} disabled={loading} style={primaryButtonStyle}>
        {loading ? t.checking : t.checkButton}
      </button>

      {result?.error && (
        <p style={{ fontSize: 13, color: "#a33", marginTop: "1rem" }}>{result.error}</p>
      )}

      {result && !result.error && (
        <div style={{ marginTop: "2rem" }}>
          {result.extraction && (
            <div style={{ marginBottom: "1rem" }}>
              {result.extraction.job_summary && (
                <p style={{ fontSize: 13, color: "#555" }}>
                  <strong>{t.jobSummaryLabel}:</strong> {result.extraction.job_summary}
                </p>
              )}
              {result.extraction.confidence === "low" && (
                <p style={{ fontSize: 13, color: "#8a5a00" }}>{t.lowConfidence}</p>
              )}
            </div>
          )}

          {result.note && <p style={{ fontSize: 14, color: "#555" }}>{result.note}</p>}

          {result.pathways.map((p) => (
            <div
              key={p.id}
              style={{
                background: "white",
                border: "1px solid #e5e5e0",
                borderRadius: 12,
                padding: "1rem 1.25rem",
                marginBottom: "1rem",
              }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 8px" }}>{p.name}</h3>
              <p style={{ fontSize: 14, color: "#333", lineHeight: 1.6, margin: "0 0 10px" }}>
                {p.summary}
              </p>
              {p.red_flags.length > 0 && (
                <div style={{ fontSize: 13, color: "#8a5a00", marginBottom: 10 }}>
                  <strong>{t.redFlagsLabel}:</strong>
                  <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>
                    {p.red_flags.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
              <a
                href={p.source.url}
                target="_blank"
                rel="noreferrer"
                style={{ fontSize: 12, color: "#0066cc" }}
              >
                {t.sourcesLabel}: {p.source.title} (verified {p.source.last_verified})
              </a>
            </div>
          ))}

          <div
            style={{
              background: "#f1efe8",
              borderRadius: 8,
              padding: "10px 12px",
              fontSize: 12,
              color: "#666",
              marginTop: "0.5rem",
            }}
          >
            {result.disclaimer}
          </div>
        </div>
      )}
    </main>
  );
}

const primaryButtonStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  borderRadius: 8,
  border: "none",
  background: "#1a1a1a",
  color: "white",
  fontSize: 15,
  fontWeight: 500,
  cursor: "pointer",
};

function langButtonStyle(active: boolean): React.CSSProperties {
  return {
    padding: "4px 14px",
    borderRadius: 6,
    border: active ? "none" : "1px solid #ccc",
    background: active ? "#1a1a1a" : "transparent",
    color: active ? "white" : "#555",
    fontSize: 13,
    cursor: "pointer",
  };
}
