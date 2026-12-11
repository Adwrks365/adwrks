import { NextResponse } from "next/server";
import { siteCheckFixtureAssetHeaders } from "@/lib/site-check/fixture-response";

const TINY_WEBP = Buffer.from(
  "UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAgA0JaQAA3AA/vuUAAA=",
  "base64",
);

export function GET() {
  return new NextResponse(TINY_WEBP, {
    status: 200,
    headers: siteCheckFixtureAssetHeaders("image/webp"),
  });
}