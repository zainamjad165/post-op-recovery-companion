import { NextResponse } from "next/server";
import { translateDischargeNotes } from "@/lib/ai";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit valid discharge instructions." }, { status: 400 });
  }
  if (
    typeof body !== "object" ||
    body === null ||
    !("notes" in body) ||
    typeof body.notes !== "string" ||
    body.notes.trim().length < 20 ||
    body.notes.length > 12_000
  ) {
    return NextResponse.json(
      { error: "Discharge text must be between 20 and 12,000 characters." },
      { status: 400 },
    );
  }
  try {
    return NextResponse.json(await translateDischargeNotes(body.notes.trim()));
  } catch (error) {
    console.error("Discharge translation failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Translation failed." },
      { status: 502 },
    );
  }
}
