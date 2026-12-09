import { NextResponse } from "next/server";
import { handleWave2ScanGet, handleWave2ScanPost } from "@/lib/public-scan/handle-wave2-post";
import { runTrackingTagsScan } from "@/lib/tracking-tags/run-scan";

export const maxDuration = 60;
export const runtime = "nodejs";

export async function GET(request: Request) {
  return handleWave2ScanGet(request, "tracking_tags");
}

export async function POST(request: Request) {
  return handleWave2ScanPost(request, {
    toolId: "tracking_tags",
    runScan: runTrackingTagsScan,
  });
}