import { NextRequest, NextResponse } from "next/server";
import { extractSituation, GeminiNotConfiguredError } from "@/lib/gemini";
import { findPathways, getDisclaimer } from "@/lib/rules";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const text: string = body?.text ?? "";
  const lang: "en" | "it" = body?.lang === "it" ? "it" : "en";

  if (!text || text.trim().length < 5) {
    return NextResponse.json(
      { error: "Please describe your situation in a bit more detail." },
      { status: 400 }
    );
  }

  let extraction;
  try {
    extraction = await extractSituation(text);
  } catch (err) {
    console.error("Gemini extraction failed:", err);
    if (err instanceof GeminiNotConfiguredError) {
      return NextResponse.json(
        {
          error:
            "AI text analysis isn't set up on this deployment (no GEMINI_API_KEY). Use the dropdown below instead, or add a free Gemini key to enable this.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Couldn't analyze that text. Try the dropdown instead." },
      { status: 500 }
    );
  }

  if (extraction.status === "eu_citizen") {
    return NextResponse.json({
      pathways: [],
      extraction,
      note:
        lang === "it"
          ? "Come cittadino UE, non hai bisogno di un permesso di lavoro per lavorare in Italia."
          : "As an EU citizen, you don't need a work permit to work in Italy.",
      disclaimer: getDisclaimer(lang),
    });
  }

  const pathways = findPathways(extraction.status).map((p) => ({
    id: p.id,
    name: lang === "it" ? p.name_it : p.name_en,
    summary: lang === "it" ? p.summary_it : p.summary_en,
    red_flags: p.red_flags ?? [],
    source: p.source,
    secondary_source: p.secondary_source,
  }));

  return NextResponse.json({
    pathways,
    extraction,
    disclaimer: getDisclaimer(lang),
  });
}
