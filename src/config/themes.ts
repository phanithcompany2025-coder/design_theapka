import type { ThemePresetId, ThemeSettings } from "./types";

export interface ThemePalette {
  id: ThemePresetId;
  nameKm: string;
  nameEn: string;
  bgPrimary: string;
  bgSecondary: string;
  bgCard: string;
  accent: string;
  accentLight: string;
  parchmentBg: string;
  parchmentText: string;
  swatches: [string, string, string];
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePalette> = {
  "royal-olive": {
    id: "royal-olive",
    nameKm: "បៃតងរាជវង្ស & មាស",
    nameEn: "Royal Emerald & Gold",
    bgPrimary: "#171c0c",
    bgSecondary: "#12160a",
    bgCard: "#1e2510",
    accent: "#d9b15a",
    accentLight: "#f7e4a8",
    parchmentBg: "#faf6ed",
    parchmentText: "#262b14",
    swatches: ["#171c0c", "#d9b15a", "#faf6ed"],
  },
  "imperial-burgundy": {
    id: "imperial-burgundy",
    nameKm: "ក្រហមឈាមជ្រូក & មាសសំប៉ាញ",
    nameEn: "Imperial Burgundy & Gold",
    bgPrimary: "#230b10",
    bgSecondary: "#18070b",
    bgCard: "#2e1017",
    accent: "#e2b866",
    accentLight: "#fae5b8",
    parchmentBg: "#fdf8f2",
    parchmentText: "#36121a",
    swatches: ["#230b10", "#e2b866", "#fdf8f2"],
  },
  "midnight-sapphire": {
    id: "midnight-sapphire",
    nameKm: "ខៀវរាត្រី & មាសផ្កាឈូក",
    nameEn: "Midnight Sapphire & Rose Gold",
    bgPrimary: "#0c1324",
    bgSecondary: "#080d1a",
    bgCard: "#131d36",
    accent: "#dfa985",
    accentLight: "#f7dcc8",
    parchmentBg: "#f8f6f2",
    parchmentText: "#162038",
    swatches: ["#0c1324", "#dfa985", "#f8f6f2"],
  },
  "ivory-bronze": {
    id: "ivory-bronze",
    nameKm: "សំរឹទ្ធបុរាណ & គុជខ្យង",
    nameEn: "Antique Bronze & Pearl",
    bgPrimary: "#1b1611",
    bgSecondary: "#130f0b",
    bgCard: "#261f18",
    accent: "#d6ae6c",
    accentLight: "#f5e3be",
    parchmentBg: "#fbf7ef",
    parchmentText: "#2c2319",
    swatches: ["#1b1611", "#d6ae6c", "#fbf7ef"],
  },
  "lotus-jade": {
    id: "lotus-jade",
    nameKm: "ត្បូងមរកត & មាសសុទ្ធ",
    nameEn: "Lotus Jade & Imperial Gold",
    bgPrimary: "#0c1e1a",
    bgSecondary: "#081512",
    bgCard: "#122a25",
    accent: "#deb558",
    accentLight: "#f8e4a8",
    parchmentBg: "#f7f9f5",
    parchmentText: "#122923",
    swatches: ["#0c1e1a", "#deb558", "#f7f9f5"],
  },
};

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  preset: "royal-olive",
  fontStyle: "royal-moul",
  showEnvelopeGate: true,
  showCountdown: true,
  showProgramme: true,
  showGallery: true,
  showVenueMap: true,
  showGift: true,
  showRsvp: true,
  enableConfetti: true,
  enableMusic: true,
};

export function resolveTheme(theme?: Partial<ThemeSettings>): {
  settings: ThemeSettings;
  palette: ThemePalette;
} {
  const settings: ThemeSettings = {
    ...DEFAULT_THEME_SETTINGS,
    ...(theme || {}),
  };
  const palette = THEME_PRESETS[settings.preset] || THEME_PRESETS["royal-olive"];
  return {
    settings,
    palette: settings.accentColor
      ? { ...palette, accent: settings.accentColor }
      : palette,
  };
}
