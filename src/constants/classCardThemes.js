export const DEFAULT_CLASS_THEME_ID = "dost-cyan-navy";

export const CLASS_CARD_THEMES = [
  { id: "dost-cyan-navy", name: "DOST Cyan Navy", gradient: "bg-linear-to-br from-[#0099D8] to-[#0A2540]" },
  { id: "sunset-amber", name: "Sunset Amber", gradient: "bg-linear-to-br from-[#EF4444] via-[#F97316] to-[#FACC15]" },
  { id: "emerald-forest", name: "Emerald Forest", gradient: "bg-linear-to-br from-[#059669] to-[#064E3B]" },
  { id: "royal-indigo", name: "Royal Indigo", gradient: "bg-linear-to-br from-[#4F46E5] to-[#1E1B4B]" },
  { id: "crimson-ruby", name: "Crimson Ruby", gradient: "bg-linear-to-br from-[#DC2626] to-[#7F1D1D]" },
  { id: "deep-violet", name: "Deep Violet", gradient: "bg-linear-to-br from-[#7C3AED] to-[#3B0764]" },
  { id: "ocean-teal", name: "Ocean Teal", gradient: "bg-linear-to-br from-[#0D9488] to-[#134E4A]" },
  { id: "warm-coral-rose", name: "Warm Coral Rose", gradient: "bg-linear-to-br from-[#E11D48] to-[#881337]" },
  { id: "golden-ochre", name: "Golden Ochre", gradient: "bg-linear-to-br from-[#D97706] to-[#78350F]" },
  { id: "midnight-slate", name: "Midnight Slate", gradient: "bg-linear-to-br from-[#334155] to-[#0F172A]" },
];

export function getClassTheme(themeId) {
  return CLASS_CARD_THEMES.find((theme) => theme.id === themeId) ?? CLASS_CARD_THEMES[0];
}
