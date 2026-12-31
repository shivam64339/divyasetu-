import { useEffect, useMemo, useRef, useState } from "react";
import SettingsBar from "./components/SettingsBar";
import { SERVICES } from "./data/content";
import { t } from "./i18n";
import {
  parseSettings, FONT_SCALE, speechLang, type AccessibilitySettings,
} from "./lib/settings";
import {
  parseChecklist, toggleItem, progressPercent, overallProgress, type ChecklistState,
} from "./lib/checklist";
import { CAMPUS_LOCATIONS, findRoute, type RouteResult } from "./lib/routes";
import { explainWithGemini } from "./lib/gemini";

interface HelpRequest { name: string; location: string; type: string; contact: string; at: string }

const SETTINGS_KEY = "divyasetu-settings";
const CHECKLIST_KEY = "divyasetu-checklist";
const HELP_KEY = "divyasetu-help-requests";
const GEMINI_KEY = "divyasetu-gemini-api-key";

function loadHelp(): HelpRequest[] {
  try {
    const v = JSON.parse(localStorage.getItem(HELP_KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}

export default function App() {
  const [settings, setSettings] = useState<AccessibilitySettings>(() =>
    parseSettings(localStorage.getItem(SETTINGS_KEY)));
  const [checklist, setChecklist] = useState<ChecklistState>(() =>
    parseChecklist(localStorage.getItem(CHECKLIST_KEY)));
  const [from, setFrom] = useState("gate");
  const [to, setTo] = useState("library");
  const [route, setRoute] = useState<RouteResult | null>(null);
  const [help, setHelp] = useState<HelpRequest[]>(loadHelp);
  const [form, setForm] = useState({ name: "", location: "", type: 0, contact: "" });
  const [announce, setAnnounce] = useState("");
  const [listening, setListening] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem(GEMINI_KEY) ?? "");
  const [geminiService, setGeminiService] = useState(SERVICES[0]?.id ?? "");
  const [geminiQuestion, setGeminiQuestion] = useState("");
  const [geminiAnswer, setGeminiAnswer] = useState("");
  const [geminiError, setGeminiError] = useState("");
  const [geminiLoading, setGeminiLoading] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const lang = settings.language;
  const s = t(lang);
  const overall = useMemo(() => overallProgress(checklist, SERVICES), [checklist]);
  const locName = (id: string) => {
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === id);
    return loc ? (lang === "hi" ? loc.nameHi : loc.nameEn) : id;
  };

  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checklist)); }, [checklist]);
  useEffect(() => { localStorage.setItem(HELP_KEY, JSON.stringify(help)); }, [help]);
  useEffect(() => { document.documentElement.lang = lang === "hi" ? "hi" : "en"; }, [lang]);

  function speak(text: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = speechLang(lang);
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith(lang === "hi" ? "hi" : "en"));
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  }
  function stopSpeaking() { window.speechSynthesis?.cancel(); }

  async function askGemini() {
    const svc = SERVICES.find((x) => x.id === geminiService) ?? SERVICES[0];
    if (!svc) return;
    const guideText = [
      svc.title[lang], svc.summary[lang],
      `${s.eligibility}: ${svc.eligibility[lang]}`,
      `${s.steps}:`, ...svc.steps.map((st) => st[lang]),
      `${s.documents}:`, ...svc.documents.map((d) => d.label[lang]),
      `${s.where}: ${svc.where[lang]}`,
    ].join("\n");
    setGeminiLoading(true);
    setGeminiError("");
    setGeminiAnswer("");
    try {
      localStorage.setItem(GEMINI_KEY, geminiKey.trim());
      const answer = await explainWithGemini(geminiKey, geminiQuestion, guideText, lang);
      setGeminiAnswer(answer);
      setAnnounce(answer);
    } catch (err) {
      setGeminiError(err instanceof Error ? err.message : "Gemini request failed. Please try again.");
    } finally {
      setGeminiLoading(false);
    }
  }

  function startVoiceInput() {
    const w = window as unknown as Record<string, unknown>;
    const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
      (new () => Record<string, unknown>) | undefined;
    if (!Ctor) { setAnnounce(s.voiceUnsupported); return; }
    const rec = new Ctor() as {
      lang: string; interimResults: boolean;
      onresult: ((e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void) | null;
      onend: (() => void) | null; onerror: (() => void) | null;
      start: () => void; stop: () => void;
    };
    rec.lang = speechLang(lang);
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setForm((f) => ({ ...f, location: transcript }));
      setAnnounce(transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => { setListening(false); setAnnounce(s.voiceUnsupported); };
    recognitionRef.current = rec;
    setListening(true);
    setAnnounce(s.listening);
    rec.start();
  }

  const card = "card rounded-3xl bg-white p-6 shadow-lg shadow-slate-200/70 ring-1 ring-slate-200/80 transition hover:shadow-xl";
  const bigBtn = "min-h-[52px] rounded-full bg-gradient-to-r from-blue-700 to-indigo-600 px-6 py-3 font-semibold text-white shadow-md shadow-blue-600/25 transition hover:from-blue-800 hover:to-indigo-700 active:scale-[0.98]";
  const input = "min-h-[52px] w-full rounded-2xl border border-slate-300 bg-[#f3edf7] px-4 py-3 shadow-sm transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100";

  return (
    <div
      data-contrast={settings.highContrast ? "high" : "normal"}
      data-motion={settings.reducedMotion ? "reduced" : "normal"}
      style={{ fontSize: `${FONT_SCALE[settings.fontSize]}rem` }}
      className="min-h-screen"
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:bg-white focus:px-4 focus:py-2 focus:text-blue-800">
        {s.skip}
      </a>
      <div aria-live="polite" className="sr-only">{announce}</div>

      <header className="mx-auto max-w-6xl px-4 pt-6">
        <div className="hero overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blue-800 via-indigo-700 to-violet-700 p-6 text-white shadow-2xl shadow-indigo-600/30 sm:p-10">
          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <p className="inline-flex rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold tracking-wide ring-1 ring-white/30">
                ✨ Build with AI · Google Gemini API
              </p>
              <h1 className="mt-5 text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl">
                DivyaSetu <span lang="hi" className="block text-4xl font-extrabold text-blue-200 sm:text-5xl">दिव्यसेतु</span>
              </h1>
              <p className="mt-4 text-xl font-medium text-blue-100">{s.tagline}</p>
              <p className="mt-3 max-w-2xl leading-relaxed text-blue-50">{s.intro}</p>
              <div className="mt-6">
                <SettingsBar settings={settings} onChange={setSettings} />
              </div>
              <nav aria-label="Sections" className="mt-5 flex flex-wrap gap-2">
                {[["#dashboard", s.dashboard], ["#services", s.services], ["#gemini", "Gemini se samjhao"], ["#routes", s.routes], ["#help", s.help]].map(([href, label]) => (
                  <a key={href} href={href} className="rounded-full bg-white/15 px-4 py-2 font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white hover:text-indigo-800">{label}</a>
                ))}
              </nav>
            </div>
            <div className="preview-card rounded-[2rem] bg-white p-5 text-slate-900 shadow-2xl" aria-hidden="true">
              <div className="flex items-center justify-between">
                <p className="font-extrabold">UDID Card Application</p>
                <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800">हिंदी + English</span>
              </div>
              <div className="mt-4 space-y-3">
                {[["Photo", true], ["Aadhaar / ID proof", true], ["Disability certificate", false]].map(([label, done]) => (
                  <div key={label as string} className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-emerald-600 text-white" : "bg-white text-slate-400 ring-1 ring-slate-300"}`}>{done ? "✓" : ""}</span>
                    <span className="font-medium">{label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-50 p-4 ring-1 ring-indigo-100">
                <p className="text-sm font-extrabold text-indigo-900">✨ Gemini se samjhao</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  “Pehle documents ready karo, phir online apply karo — main step-by-step samjhata hoon.”
                </p>
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-900">♿ Step-free route</span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-900">🔊 Voice readout</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        <section aria-label="Highlights" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["🌐", lang === "hi" ? "हिंदी + English" : "Hindi + English", lang === "hi" ? "Har guide dono bhashaon me" : "Every guide in both languages"],
            ["🔊", lang === "hi" ? "Voice readout" : "Voice readout", lang === "hi" ? "Suno, padhne ki majboori nahi" : "Listen instead of reading"],
            ["♿", lang === "hi" ? "Step-free routes" : "Step-free routes", lang === "hi" ? "Ramp aur lift wala rasta pehle" : "Ramps and lifts first, always"],
            ["✨", "Gemini se samjhao", lang === "hi" ? "Gemini API aasan shabdon me samjhaye" : "Gemini API explains in simple words"],
          ].map(([icon, title, body]) => (
            <div key={title} className="card rounded-[1.75rem] bg-white p-5 shadow-md shadow-slate-200/70 ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-2xl">{icon}</div>
              <h2 className="mt-3 text-lg font-extrabold text-slate-900">{title}</h2>
              <p className="muted mt-1 text-slate-600">{body}</p>
            </div>
          ))}
        </section>
        <section id="dashboard" aria-labelledby="dashboard-h" className={card}>
          <h2 id="dashboard-h" className="text-2xl font-extrabold tracking-tight text-slate-900">{s.dashboard}</h2>
          <p className="mt-3">
            {s.checklistProgress}: <strong>{overall.done}/{overall.total}</strong> {s.documentsReady} ({overall.percent}%)
          </p>
          <div role="progressbar" aria-valuenow={overall.percent} aria-valuemin={0} aria-valuemax={100}
            aria-label={s.checklistProgress} className="mt-2 h-4 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-4 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 transition-all" style={{ width: `${overall.percent}%` }} />
          </div>
          <p className="muted mt-3 text-slate-700">
            {s.settingsSummary}: {lang === "hi" ? "हिंदी" : "English"} · {s.fontSize}: {settings.fontSize} · {s.contrast}: {settings.highContrast ? s.on : s.off} · {s.motion}: {settings.reducedMotion ? s.on : s.off}
          </p>
          <button type="button" className={`${bigBtn} mt-4`} onClick={() => speak(`${s.intro} ${s.checklistProgress}: ${overall.done} / ${overall.total}`)}>
            🔊 {s.listen}
          </button>{" "}
          <button type="button" className="min-h-[52px] rounded-lg border border-slate-400 px-5 py-3 font-semibold" onClick={stopSpeaking}>
            {s.stop}
          </button>
        </section>

        <section id="services" aria-labelledby="services-h">
          <h2 id="services-h" className="text-2xl font-extrabold tracking-tight text-slate-900">{s.services}</h2>
          <p className="muted mt-1 text-slate-700">{s.servicesNote}</p>
          <div className="mt-4 space-y-5">
            {SERVICES.map((svc) => {
              const pct = progressPercent(checklist, svc.documents.map((d) => d.id));
              const readText = [svc.title[lang], svc.summary[lang], s.eligibility, svc.eligibility[lang],
                s.steps, ...svc.steps.map((st) => st[lang]), s.where, svc.where[lang]].join(". ");
              return (
                <article key={svc.id} className={card} aria-labelledby={`${svc.id}-h`}>
                  <h3 id={`${svc.id}-h`} className="text-xl font-bold">{svc.title[lang]}</h3>
                  <p className="mt-2">{svc.summary[lang]}</p>
                  <h4 className="mt-4 font-bold">{s.eligibility}</h4>
                  <p>{svc.eligibility[lang]}</p>
                  <h4 className="mt-4 font-bold">{s.steps}</h4>
                  <ol className="list-decimal space-y-1 pl-6">
                    {svc.steps.map((st, i) => <li key={i}>{st[lang]}</li>)}
                  </ol>
                  <h4 className="mt-4 font-bold">{s.documents} ({pct}%)</h4>
                  <ul className="space-y-2">
                    {svc.documents.map((doc) => (
                      <li key={doc.id}>
                        <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-lg border border-slate-300 px-3 py-2">
                          <input type="checkbox" className="h-6 w-6 shrink-0"
                            checked={!!checklist[doc.id]}
                            onChange={() => setChecklist((c) => toggleItem(c, doc.id))} />
                          <span>{doc.label[lang]}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                  <h4 className="mt-4 font-bold">{s.where}</h4>
                  <p>{svc.where[lang]}</p>
                  <button type="button" className={`${bigBtn} mt-4`} onClick={() => speak(readText)}>
                    🔊 {s.listen}: {svc.title[lang]}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        <section id="gemini" aria-labelledby="gemini-h" className={`${card} gemini-card`}>
          <h2 id="gemini-h" className="text-2xl font-extrabold tracking-tight text-slate-900">✨ Gemini se samjhao</h2>
          <p className="muted mt-1 text-slate-700">
            {lang === "hi"
              ? "Kisi bhi guide ke baare me apna sawaal poochho — Google Gemini API use karke DivyaSetu use aasan shabdon me, step-by-step samjhayega. Jawab sun bhi sakte ho."
              : "Ask any question about a guide — DivyaSetu uses the Google Gemini API to explain it in simple words, step by step. You can also listen to the answer."}
          </p>
          <div className="mt-4 grid gap-4">
            <div>
              <label htmlFor="gemini-key" className="mb-1 block font-semibold">
                {lang === "hi" ? "Apni Gemini API key" : "Your Gemini API key"}
              </label>
              <input id="gemini-key" className={input} type="password" autoComplete="off"
                placeholder="AIza…" value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)} />
              <p className="muted mt-1 text-slate-700">
                {lang === "hi"
                  ? "Key sirf tumhare browser me rehti hai aur seedha Google Gemini API ko jaati hai. Free key yahan se milegi: "
                  : "Your key stays only in your browser and goes directly to the Google Gemini API. Get a free key at: "}
                <a className="underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
                  aistudio.google.com/apikey
                </a>
              </p>
            </div>
            <div>
              <label htmlFor="gemini-service" className="mb-1 block font-semibold">{s.services}</label>
              <select id="gemini-service" className={input} value={geminiService}
                onChange={(e) => setGeminiService(e.target.value)}>
                {SERVICES.map((svc) => <option key={svc.id} value={svc.id}>{svc.title[lang]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="gemini-question" className="mb-1 block font-semibold">
                {lang === "hi" ? "Tumhara sawaal" : "Your question"}
              </label>
              <textarea id="gemini-question" className={input} rows={3}
                placeholder={lang === "hi" ? "Jaise: UDID card ke liye pehle kya karna hoga?" : "For example: What should I do first for a UDID card?"}
                value={geminiQuestion} onChange={(e) => setGeminiQuestion(e.target.value)} />
            </div>
            <button type="button" className={bigBtn} disabled={geminiLoading} onClick={askGemini}>
              {geminiLoading
                ? (lang === "hi" ? "Gemini soch raha hai…" : "Gemini is thinking…")
                : (lang === "hi" ? "✨ Gemini se samjhao" : "✨ Explain with Gemini")}
            </button>
            {geminiError && (
              <p role="alert" className="rounded-lg border border-red-400 p-3">{geminiError}</p>
            )}
            {geminiAnswer && (
              <div aria-live="polite" className="rounded-lg border border-slate-300 p-4">
                <h3 className="font-bold">{lang === "hi" ? "Gemini ka jawab" : "Gemini's answer"}</h3>
                <p className="mt-2 whitespace-pre-wrap">{geminiAnswer}</p>
                <button type="button" className={`${bigBtn} mt-3`} onClick={() => speak(geminiAnswer)}>
                  🔊 {s.listen}
                </button>
              </div>
            )}
          </div>
        </section>

        <section id="routes" aria-labelledby="routes-h" className={card}>
          <h2 id="routes-h" className="text-2xl font-extrabold tracking-tight text-slate-900">{s.routes}</h2>
          <p className="muted mt-1 text-slate-700">{s.routesNote}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="from" className="mb-1 block font-semibold">{s.from}</label>
              <select id="from" className={input} value={from} onChange={(e) => setFrom(e.target.value)}>
                {CAMPUS_LOCATIONS.map((l) => <option key={l.id} value={l.id}>{lang === "hi" ? l.nameHi : l.nameEn}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="to" className="mb-1 block font-semibold">{s.to}</label>
              <select id="to" className={input} value={to} onChange={(e) => setTo(e.target.value)}>
                {CAMPUS_LOCATIONS.map((l) => <option key={l.id} value={l.id}>{lang === "hi" ? l.nameHi : l.nameEn}</option>)}
              </select>
            </div>
          </div>
          <button type="button" className={`${bigBtn} mt-4`}
            onClick={() => {
              const r = findRoute(from, to);
              setRoute(r);
              if (r) setAnnounce(`${s.routeSummary}: ${r.path.map(locName).join(" → ")}. ${r.totalDistanceM} ${s.metres}. ${r.fullyStepFree ? s.fullyStepFree : s.notStepFree}`);
            }}>
            {s.planRoute}
          </button>
          {route && (
            <div className="mt-4" aria-live="polite">
              <p><strong>{s.routeSummary}:</strong> {route.path.map(locName).join(" → ")}</p>
              <p>{route.totalDistanceM} {s.metres} · {route.fullyStepFree ? `✅ ${s.fullyStepFree}` : `⚠️ ${s.notStepFree}`}</p>
              <ol className="mt-2 list-decimal space-y-1 pl-6">
                {route.segments.map((seg, i) => (
                  <li key={i}>{locName(route.path[i])} → {locName(route.path[i + 1])}: {seg.distanceM} {s.metres} — {lang === "hi" ? seg.noteHi : seg.noteEn}</li>
                ))}
              </ol>
              <button type="button" className={`${bigBtn} mt-3`}
                onClick={() => speak(`${s.routeSummary}: ${route.path.map(locName).join(", ")}. ${route.totalDistanceM} ${s.metres}. ${route.fullyStepFree ? s.fullyStepFree : s.notStepFree}`)}>
                🔊 {s.listen}
              </button>
            </div>
          )}
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {CAMPUS_LOCATIONS.map((l) => (
              <li key={l.id} className="rounded-lg border border-slate-300 p-3">
                <strong>{lang === "hi" ? l.nameHi : l.nameEn}</strong>
                <span className="muted block text-slate-700">
                  {s.ramp}: {l.ramp ? s.yes : s.no} · {s.lift}: {l.lift ? s.yes : s.no} · {s.washroom}: {l.accessibleWashroom ? s.yes : s.no}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section id="help" aria-labelledby="help-h" className={card}>
          <h2 id="help-h" className="text-2xl font-extrabold tracking-tight text-slate-900">{s.help}</h2>
          <p className="muted mt-1 text-slate-700">{s.helpNote}</p>
          <form className="mt-4 grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const req: HelpRequest = {
                name: form.name.trim(), location: form.location.trim(),
                type: s.helpTypes[form.type], contact: form.contact.trim(),
                at: new Date().toISOString(),
              };
              if (!req.name || !req.location) return;
              setHelp((h) => [req, ...h]);
              setForm({ name: "", location: "", type: 0, contact: "" });
              setAnnounce(s.submitHelp);
            }}>
            <div>
              <label htmlFor="h-name" className="mb-1 block font-semibold">{s.name}</label>
              <input id="h-name" className={input} required value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="h-location" className="mb-1 block font-semibold">{s.location}</label>
              <div className="flex gap-2">
                <input id="h-location" className={input} required value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })} />
                <button type="button" className="min-h-[52px] shrink-0 rounded-lg border border-slate-400 px-4 font-semibold"
                  aria-pressed={listening} onClick={startVoiceInput}>
                  🎙️ {listening ? s.listening : s.voice}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="h-type" className="mb-1 block font-semibold">{s.helpType}</label>
              <select id="h-type" className={input} value={form.type}
                onChange={(e) => setForm({ ...form, type: Number(e.target.value) })}>
                {s.helpTypes.map((h, i) => <option key={h} value={i}>{h}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="h-contact" className="mb-1 block font-semibold">{s.contact}</label>
              <input id="h-contact" className={input} type="tel" value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })} autoComplete="tel" />
            </div>
            <button type="submit" className={`${bigBtn} sm:col-span-2`}>{s.submitHelp}</button>
          </form>
          {help.length > 0 && (
            <div className="mt-5">
              <h3 className="font-bold">{s.savedRequests}</h3>
              <ul className="mt-2 space-y-2">
                {help.map((h, i) => (
                  <li key={i} className="rounded-lg border border-slate-300 p-3">
                    <strong>{h.name}</strong> — {h.type} · {h.location}{h.contact ? ` · ${h.contact}` : ""}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-10">
        <p className="muted text-slate-700">{s.footer}</p>
      </footer>
    </div>
  );
}
