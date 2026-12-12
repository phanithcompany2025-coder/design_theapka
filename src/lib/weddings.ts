import fs from "fs";
import path from "path";
import defaultWeddings from "@/config/weddings.json";
import type { WeddingRecord } from "@/config/types";

const weddingsFilePath = path.join(process.cwd(), "src", "config", "weddings.json");

export function getAllWeddings(): WeddingRecord[] {
  try {
    if (fs.existsSync(weddingsFilePath)) {
      const parsed = JSON.parse(fs.readFileSync(weddingsFilePath, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as WeddingRecord[];
      }
    }
  } catch {}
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
