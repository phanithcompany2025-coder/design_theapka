import weddingData from "./wedding-data.json";
import type { WeddingData } from "./types";

export type WeddingConfigType = WeddingData;

export const weddingConfig: WeddingConfigType = weddingData as WeddingData;
