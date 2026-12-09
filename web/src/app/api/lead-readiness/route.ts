import { handleWave2ScanGet, handleWave2ScanPost } from "@/lib/public-scan/handle-wave2-post";
import { runLeadReadinessScan } from "@/lib/lead-readiness/run-scan";

export const maxDuration = 60;
export const runtime = "nodejs";

export async function GET(request: Request) {
  return handleWave2ScanGet(request, "lead_readiness");
}

export async function POST(request: Request) {
  return handleWave2ScanPost(request, {
    toolId: "lead_readiness",
    runScan: runLeadReadinessScan,
  });
}