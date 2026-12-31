import type { AccessibilitySettings, FontSize, Language } from "../lib/settings";
import { t } from "../i18n";

interface Props {
  settings: AccessibilitySettings;
  onChange: (s: AccessibilitySettings) => void;
}

export default function SettingsBar({ settings, onChange }: Props) {
  const s = t(settings.language);
  const btn = "min-h-[48px] rounded-full border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 shadow-sm transition hover:border-blue-500 hover:text-blue-800";
  const active = "border-blue-700 bg-gradient-to-r from-blue-700 to-indigo-600 text-white hover:text-white";
  return (
    <section aria-label={s.settingsSummary} className="card rounded-3xl bg-white/95 p-4 text-slate-900 shadow-lg">
      <div className="flex flex-wrap items-center gap-4">
        <div role="group" aria-label={s.language} className="flex gap-2">
          {(["en", "hi"] as Language[]).map((l) => (
            <button key={l} type="button" aria-pressed={settings.language === l}
              className={`${btn} ${settings.language === l ? active : ""}`}
              onClick={() => onChange({ ...settings, language: l })}>
              {l === "en" ? "English" : "हिंदी"}
            </button>
          ))}
        </div>
        <div role="group" aria-label={s.fontSize} className="flex gap-2">
          {([["normal", s.normal], ["large", s.large], ["extra-large", s.extraLarge]] as [FontSize, string][]).map(([v, label]) => (
            <button key={v} type="button" aria-pressed={settings.fontSize === v}
              className={`${btn} ${settings.fontSize === v ? active : ""}`}
              onClick={() => onChange({ ...settings, fontSize: v })}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" aria-pressed={settings.highContrast}
          className={`${btn} ${settings.highContrast ? active : ""}`}
          onClick={() => onChange({ ...settings, highContrast: !settings.highContrast })}>
          {s.contrast}: {settings.highContrast ? s.on : s.off}
        </button>
        <button type="button" aria-pressed={settings.reducedMotion}
          className={`${btn} ${settings.reducedMotion ? active : ""}`}
          onClick={() => onChange({ ...settings, reducedMotion: !settings.reducedMotion })}>
          {s.motion}: {settings.reducedMotion ? s.on : s.off}
        </button>
      </div>
    </section>
  );
}
