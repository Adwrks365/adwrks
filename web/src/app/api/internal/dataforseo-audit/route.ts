import { NextResponse } from "next/server";

/** Retired PR #52 diagnostic surface — always not found. */
function notFound() {
  return NextResponse.json({ error: "Not Found" }, { status: 404 });
}

export function GET() {
  return notFound();
}

export function POST() {
  return notFound();
}