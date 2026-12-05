import { NextResponse } from "next/server";
import { suggestAddresses } from "@/lib/property/provider";

export async function GET(request: Request) {
  const keyword = new URL(request.url).searchParams.get("q") ?? "";
  return NextResponse.json({ suggestions: suggestAddresses(keyword) });
}
