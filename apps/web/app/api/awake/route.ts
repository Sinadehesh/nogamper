import { API_BASE_URL } from "@/lib/server/api-address";

/**
 * Tells a scheduled job whether the back end is up, and by asking, keeps it up.
 *
 * The back end runs on a plan that puts a server to sleep after fifteen
 * minutes without a request. A job in .github/workflows/keep-awake.yml calls
 * this address every five minutes; this route calls the back end's readiness
 * check from the server, so the back end's own address is never in the
 * repository and never reaches a browser.
 *
 * 204 when it answered, 503 when it did not. No body, nothing about the back
 * end in either, and never kept: a kept answer would not wake anything. The
 * route reads no cookie, sends no key and does nothing else.
 */

export const dynamic = "force-dynamic";

const TIMEOUT_MS = 8_000;
const HEADERS = { "Cache-Control": "no-store" };

export async function GET(): Promise<Response> {
  try {
    const response = await fetch(`${API_BASE_URL}/health/ready`, {
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return new Response(null, { status: response.ok ? 204 : 503, headers: HEADERS });
  } catch {
    return new Response(null, { status: 503, headers: HEADERS });
  }
}
