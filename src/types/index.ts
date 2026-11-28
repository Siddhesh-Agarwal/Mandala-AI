import type { z } from "zod";
import { filterSchema, generateSchema } from "@/lib/schemas";

export const formSchema = generateSchema;
export type FormValues = z.infer<typeof formSchema>;

export const galleryFormSchema = filterSchema;
export type GalleryFormValues = z.infer<typeof galleryFormSchema>;

export type Image = {
  id: string;
  url: string;
  pattern: "kolam" | "rangoli" | "mandala";
  festiveMode: boolean;
  createdAt: string;
};
