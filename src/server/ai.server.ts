import { env } from "cloudflare:workers";
import type { Pattern } from "@/lib/schemas";
import { putImage } from "./storage.server";

const MODEL = "@cf/black-forest-labs/flux-2-klein-9b";
const IMAGE_EDGE = 1024;

/**
 * FLUX.2 accepts multipart form data even when only a prompt is sent. Passing
 * the form through a Response serializes it and produces the boundary that the
 * Content-Type header needs.
 */
function buildRequest(prompt: string) {
  const form = new FormData();
  form.append("prompt", prompt);
  form.append("width", String(IMAGE_EDGE));
  form.append("height", String(IMAGE_EDGE));

  const { body, headers } = new Response(form);
  if (!body) throw new Error("Could not serialize the image request.");

  return {
    multipart: {
      body,
      contentType: headers.get("content-type") ?? "multipart/form-data",
    },
  };
}

function getPrompt(pattern: Pattern, festiveMode: boolean): string {
  if (pattern === "kolam") {
    if (festiveMode) {
      return "top view of a grand festive Kolam on a black floor, elaborate symmetrical geometric mandala with white rice flour and bright accent colors, decorated with flowers and small oil lamps, intricate dot grid design, traditional South Indian festival ambience, highly detailed digital illustration, glowing warm light";
    }
    return "top view of a traditional Kolam design on a black floor, intricate symmetrical geometric pattern drawn with white rice flour, dot grid structure, minimalist monochrome mandala, highly detailed digital illustration, soft natural lighting";
  } else if (pattern === "rangoli") {
    if (festiveMode) {
      return "top view of a vibrant festive rangoli on a black floor, large symmetrical mandala with complex floral motifs, peacock and lotus patterns, made with multicolored powders and fresh flower petals, decorated with glowing oil lamps (diyas) and candles, rich Diwali ambience, bright saturated colors, highly detailed digital artwork";
    }
    return "top view of a vibrant rangoli design on a black floor, symmetrical mandala layout with floral motifs and oil lamps (diyas), made with colorful powders and flower petals, festive Diwali ambience, richly saturated hues, detailed digital painting";
  } else {
    if (festiveMode) {
      return "top view of a grand colorful mandala on a black floor, elaborate symmetrical radial design with vibrant patterns, decorated with glowing lamps and floral accents, spiritual festive ambience, richly detailed digital artwork, glowing highlights";
    }
    return "top view of an intricate mandala design on a black floor, perfectly symmetrical radial patterns with fine linework, detailed sacred geometry, elegant monochrome style, highly detailed digital artwork, soft natural lighting";
  }
}

export async function generateImage(
  pattern: Pattern,
  festiveMode: boolean,
  numImages = 2,
): Promise<string[]> {
  const prompt = getPrompt(pattern, festiveMode);
  const responses = await Promise.all(
    Array.from({ length: numImages }, () => env.AI.run(MODEL, buildRequest(prompt))),
  );

  const urls = await Promise.all(responses.map((response) => putImage(response.image)));
  return urls.filter((url) => url !== "");
}
