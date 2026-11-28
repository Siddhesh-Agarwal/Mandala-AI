import { env } from "cloudflare:workers";
import { atob } from "node:buffer";
import { r2KeyFromUrl } from "@/lib/r2-key";

export async function putImage(base64?: string): Promise<string> {
  if (!base64) return "";
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const key = crypto.randomUUID();
  await env.R2.put(key, bytes, {
    httpMetadata: { contentType: "image/jpeg", contentDisposition: "inline" },
  });
  return `/media/${key}`;
}

export async function deleteImageObject(url: string): Promise<void> {
  const key = r2KeyFromUrl(url);
  if (key) await env.R2.delete(key);
}
