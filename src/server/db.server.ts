import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { env } from "cloudflare:workers";
import type { FilterInput } from "@/lib/schemas";
import type { Image } from "@/types";
import { imageTable } from "./db/schema";

export function getDb() {
  return drizzle(env.DB);
}

export async function listImageRows(filter: FilterInput): Promise<Image[]> {
  const conditions = [];
  if (filter.pattern !== "all") {
    conditions.push(eq(imageTable.pattern, filter.pattern));
  }
  if (filter.festiveModeOnly === "yes") {
    conditions.push(eq(imageTable.festiveMode, true));
  }
  const rows = await getDb()
    .select()
    .from(imageTable)
    .where(and(...conditions))
    .orderBy(desc(imageTable.createdAt));
  return rows as Image[];
}

export async function insertImageRows(
  rows: { url: string; pattern: string; festiveMode: boolean }[],
): Promise<Image[]> {
  if (rows.length === 0) return [];
  return (await getDb()
    .insert(imageTable)
    .values(rows)
    .returning()) as Image[];
}

export async function deleteImageRow(id: string): Promise<Image | null> {
  const rows = await getDb()
    .delete(imageTable)
    .where(eq(imageTable.id, id))
    .limit(1)
    .returning();
  return (rows[0] as Image | undefined) ?? null;
}
