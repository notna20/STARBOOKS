import { CLASS_CARD_THEMES, getClassTheme } from "../constants/classCardThemes";

export default function ClassThemePicker({ themeId, onChange, title }) {
  const selectedTheme = getClassTheme(themeId);
  const previewTitle = title?.trim() || "Your class name";

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 block text-sm font-semibold text-slate-700">Card Color</legend>
      <div className="grid grid-cols-5 gap-3" role="radiogroup" aria-label="Class card color">
        {CLASS_CARD_THEMES.map((theme) => {
          const selected = selectedTheme.id === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={theme.name}
              title={theme.name}
              onClick={() => onChange(theme.id)}
              className={`relative aspect-square rounded-xl bg-linear-to-br ${theme.gradient.replace("bg-linear-to-br ", "")} ${selected ? "z-10 ring-2 ring-[#0099D8] ring-offset-2" : "hover:ring-2 hover:ring-white hover:ring-offset-2 hover:ring-offset-slate-400"}`}
            >
              {selected && <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-lg font-black text-white drop-shadow"><span className="rounded-full bg-slate-950/35 px-1.5">✓</span></span>}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs font-medium text-slate-500">Selected: {selectedTheme.name}</p>
      <div className={`relative mt-3 overflow-hidden rounded-xl px-4 py-4 text-white shadow-sm ${selectedTheme.gradient}`}>
        <span aria-hidden="true" className="absolute inset-0 bg-slate-950/10" />
        <span className="absolute -right-2 -top-5 text-6xl leading-none text-white/10">✦</span>
        <p className="relative text-[10px] font-bold uppercase tracking-[0.16em] text-white/75 drop-shadow-sm">Class preview</p>
        <p className="relative mt-1 truncate text-base font-extrabold drop-shadow-sm">{previewTitle}</p>
      </div>
    </fieldset>
  );
}
