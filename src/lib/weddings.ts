import defaultWeddings from "@/config/weddings.json";
import { readJsonData } from "@/lib/storage";
import type { WeddingRecord } from "@/config/types";

export function getAllWeddings(): WeddingRecord[] {
  const parsed = readJsonData<WeddingRecord[]>("weddings.json", defaultWeddings as WeddingRecord[]);
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed;
  }
  return defaultWeddings as WeddingRecord[];
}

export function getActiveWedding(): WeddingRecord {
  const all = getAllWeddings();
  return all.find((w) => w.active) || all[0];
}

export function getWeddingBySlug(slug: string): WeddingRecord | null {
  const all = getAllWeddings();
  return all.find((w) => w.slug === slug || w.id === slug) || null;
}
