import { NextRequest, NextResponse } from "next/server";
import { findPathways, getDisclaimer, UserStatus } from "@/lib/rules";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const status: UserStatus | undefined = body?.status;
  const lang: "en" | "it" = body?.lang === "it" ? "it" : "en";

  if (!status) {
    return NextResponse.json(
      { error: "Missing 'status' field." },
      { status: 400 }
    );
  }

  if (status === "eu_citizen") {
    return NextResponse.json({
      pathways: [],
      note:
        lang === "it"
          ? "Come cittadino UE, non hai bisogno di un permesso di lavoro per lavorare in Italia."
          : "As an EU citizen, you don't need a work permit to work in Italy.",
      disclaimer: getDisclaimer(lang),
    });
  }

  const pathways = findPathways(status).map((p) => ({
    id: p.id,
    name: lang === "it" ? p.name_it : p.name_en,
    summary: lang === "it" ? p.summary_it : p.summary_en,
    red_flags: p.red_flags ?? [],
    source: p.source,
    secondary_source: p.secondary_source,
  }));

  return NextResponse.json({
    pathways,
    disclaimer: getDisclaimer(lang),
  });
}
