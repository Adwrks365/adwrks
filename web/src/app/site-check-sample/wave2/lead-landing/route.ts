import { NextResponse } from "next/server";
import { wave2FixtureHtml } from "@/lib/public-scan/wave2-fixture-html";

export function GET() {
  return new NextResponse(wave2FixtureHtml("lead-landing"), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}