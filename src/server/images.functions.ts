import { createServerFn } from "@tanstack/react-start";
import { deleteRequestSchema, filterSchema, generateRequestSchema } from "@/lib/schemas";
import { generateImage } from "./ai.server";
import { deleteImageRow, insertImageRows, listImageRows } from "./db.server";
import { deleteImageObject } from "./storage.server";
import { assertTurnstile } from "./turnstile.server";

export const listImages = createServerFn({ method: "GET" })
  .validator(filterSchema)
  .handler(({ data }) => listImageRows(data));

export const generateImages = createServerFn({ method: "POST" })
  .validator(generateRequestSchema)
  .handler(async ({ data }) => {
    await assertTurnstile(data.turnstileToken, "generate");

    const festiveMode = data.festiveMode === "yes";
    const urls = await generateImage(data.pattern, festiveMode);
    return insertImageRows(
      urls.map((url) => ({ url, pattern: data.pattern, festiveMode })),
    );
  });

export const deleteImage = createServerFn({ method: "POST" })
  .validator(deleteRequestSchema)
  .handler(async ({ data }) => {
    await assertTurnstile(data.turnstileToken, "delete");

    const row = await deleteImageRow(data.id);
    if (!row) throw new Error("Image not found");
    await deleteImageObject(row.url);
    return row;
  });
