import { NextResponse } from "next/server";
import { unsubscribeByToken } from "@/lib/perseus/alpha-store";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim();
  if (!token) {
    return new NextResponse("Missing unsubscribe token.", { status: 400 });
  }

  unsubscribeByToken(token);
  // Always say the same thing, whether the token matched or was already used — an unsubscribe
  // link should never leak whether an email address is on the list.
  return new NextResponse(
    "You're unsubscribed from Perseus Code alpha emails. You won't receive any more from this list.",
    { status: 200, headers: { "content-type": "text/plain; charset=utf-8" } },
  );
}
