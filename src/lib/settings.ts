export type Language = "en" | "hi";
export type FontSize = "normal" | "large" | "extra-large";

export interface AccessibilitySettings {
  language: Language;
  fontSize: FontSize;
  highContrast: boolean;
  reducedMotion: boolean;
}

export const DEFAULT_SETTINGS: AccessibilitySettings = {
  language: "en",
  fontSize: "normal",
  highContrast: false,
  reducedMotion: false,
};

export const FONT_SCALE: Record<FontSize, number> = {
  normal: 1,
  large: 1.2,
  "extra-large": 1.45,
};

/** Parse persisted settings defensively: unknown/invalid values fall back to defaults. */
export function parseSettings(raw: string | null): AccessibilitySettings {
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const v = JSON.parse(raw) as Partial<AccessibilitySettings>;
    return {
      language: v.language === "hi" ? "hi" : "en",
      fontSize:
        v.fontSize === "large" || v.fontSize === "extra-large" ? v.fontSize : "normal",
      highContrast: v.highContrast === true,
      reducedMotion: v.reducedMotion === true,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function speechLang(language: Language): string {
  return language === "hi" ? "hi-IN" : "en-IN";
}
