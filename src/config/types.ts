export interface LocalizedText {
  km: string;
  en: string;
}

export interface ProgrammeRow {
  t: string;
  pkm: string;
  pen: string;
  km: string;
  en: string;
  main?: boolean;
}

export interface ProgrammeDay {
  km: string;
  en: string;
  rows: ProgrammeRow[];
}

export interface GiftAccount {
  side: LocalizedText;
  bank: string;
  name: string;
  accountNumber?: string;
  qr: string;
}

export type ThemePresetId =
  | "royal-olive"
  | "imperial-burgundy"
  | "midnight-sapphire"
  | "ivory-bronze"
  | "lotus-jade";

export type FontStyleId = "royal-moul" | "modern-serif" | "classic-script";

export interface ThemeSettings {
  preset: ThemePresetId;
  accentColor?: string;
  fontStyle: FontStyleId;
  showEnvelopeGate: boolean;
  showCountdown: boolean;
  showProgramme: boolean;
  showGallery: boolean;
  showVenueMap: boolean;
  showGift: boolean;
  showRsvp: boolean;
  enableConfetti: boolean;
  enableMusic: boolean;
}

export interface WeddingData {
  couple: {
    groom: {
      km: string;
      en: string;
      initialKm: string;
      initialEn: string;
    };
    bride: {
      km: string;
      en: string;
      initialKm: string;
      initialEn: string;
    };
  };
  families: {
    groom: {
      father: LocalizedText;
      mother: LocalizedText;
    };
    bride: {
      father: LocalizedText;
      mother: LocalizedText;
    };
  };
  date: string;
  lunar: LocalizedText;
  venue: {
    name: LocalizedText;
    address: LocalizedText;
    lat: number;
    lng: number;
    mapsUrl: string;
    note?: LocalizedText;
  };
  contacts: Array<{
    label: string;
    tel: string;
  }>;
  programme: ProgrammeDay[];
  gift: {
    enabled: boolean;
    accounts: GiftAccount[];
  };
  music?: string;
  heroImage?: string;
  coupleImage?: string;
  gallery?: string[];
  story?: LocalizedText;
  theme?: ThemeSettings;
}

export interface WeddingRecord {
  id: string;
  slug: string;
  title: string;
  active: boolean;
  createdAt: string;
  data: WeddingData;
}

export interface GuestRecord {
  id: string;
  weddingSlug?: string;
  name: string;
  category: "vip" | "groom" | "bride" | "friend" | "colleague" | "other";
  sent: boolean;
  createdAt: string;
  phone?: string;
  note?: string;
}

export interface RsvpRecord {
  id: string;
  weddingSlug: string;
  guestName: string;
  attending: "yes" | "no" | "maybe";
  guestsCount: number;
  wish: string;
  createdAt: string;
}
