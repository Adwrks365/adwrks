import * as real from "next/server";
import { afterQueue } from "./leads-crm-state.mjs";

export * from "next/server";

export function after(fn) {
  afterQueue.push(Promise.resolve().then(fn));
}

export const NextResponse = real.NextResponse;