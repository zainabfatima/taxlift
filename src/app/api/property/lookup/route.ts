import { NextResponse } from "next/server";
import { lookupProperty } from "@/lib/property/provider";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get("address")?.trim() ?? "";

  if (!address) {
    return NextResponse.json(
      { error: "Missing address query parameter." },
      { status: 400 },
    );
  }

  try {
    const result = await lookupProperty(address);
    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Property lookup failed.";
    return NextResponse.json({ ok: false, error: message }, { status: 404 });
  }
}
