import { env } from "cloudflare:workers";
import { getRequest } from "@tanstack/react-start/server";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048;
const VERIFY_TIMEOUT_MS = 10_000;

export type TurnstileAction = "generate" | "delete";

type SiteverifyResult = {
  success?: boolean;
  hostname?: string;
  action?: string;
  "error-codes"?: string[];
};

function expectedHostnames(): Set<string> {
  const configured = env.TURNSTILE_HOSTNAMES ?? "";
  const hostnames = configured
    .split(",")
    .map((hostname) => hostname.trim())
    .filter(Boolean);

  // Only a development build may accept a local hostname. Production builds
  // must come exclusively from the deployment-specific allowlist.
  if (import.meta.env.DEV) {
    hostnames.push("localhost", "127.0.0.1");
  }

  return new Set(hostnames);
}

function clientIp(): string | undefined {
  return getRequest().headers.get("cf-connecting-ip") ?? undefined;
}

/**
 * Verifies a single-use Turnstile token against Cloudflare Siteverify before the
 * caller runs any billable or destructive work. Fails closed on every error.
 */
export async function assertTurnstile(token: string, action: TurnstileAction) {
  const secret = env.TURNSTILE_SECRET;
  const hostnames = expectedHostnames();

  if (!secret || hostnames.size === 0) {
    console.error("Turnstile is not configured.");
    throw new Error("Verification is unavailable. Please try again later.");
  }

  if (token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    throw new Error("Could not verify you're human. Please try again.");
  }

  const body = new URLSearchParams({ secret, response: token });
  const ip = clientIp();
  if (ip) body.set("remoteip", ip);

  let result: SiteverifyResult;
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS),
    });

    if (!response.ok) {
      throw new Error(`siteverify returned ${response.status}`);
    }

    result = (await response.json()) as SiteverifyResult;
  } catch (error) {
    console.error("Turnstile siteverify failed.", error);
    throw new Error("Could not verify you're human. Please try again.");
  }

  if (
    result.success !== true ||
    result.action !== action ||
    typeof result.hostname !== "string" ||
    !hostnames.has(result.hostname)
  ) {
    console.warn("Turnstile rejected a request.", {
      action,
      codes: result["error-codes"],
    });
    throw new Error("Could not verify you're human. Please try again.");
  }
}
