import { NextResponse } from "next/server";
import { siteCheckFixtureHtml } from "@/lib/site-check/fixture-html";
import { siteCheckFixtureHtmlHeaders } from "@/lib/site-check/fixture-response";

export function GET() {
  return new NextResponse(siteCheckFixtureHtml("services"), {
    headers: siteCheckFixtureHtmlHeaders(),
  });
}