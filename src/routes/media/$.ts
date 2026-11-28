import { createFileRoute } from "@tanstack/react-router";
import { env } from "cloudflare:workers";

const KEY = /^(?!.*\.\.)[A-Za-z0-9._-]+$/;

export const Route = createFileRoute("/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const key = params._splat ?? "";
        if (!KEY.test(key)) {
          return new Response("Not found", { status: 404 });
        }
        const object = await env.R2.get(key);
        if (!object) {
          return new Response("Not found", { status: 404 });
        }
        return new Response(object.body, {
          headers: {
            "Content-Type": object.httpMetadata?.contentType ?? "image/jpeg",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
