# DivyaSetu दिव्यसेतु — Accessible Campus & Public Service Assistant

An accessibility-first, bilingual (Hindi + English) web app that helps **Divyangjan students** (persons with disabilities) use public services, plan step-free campus routes, and keep document checklists ready — by touch, keyboard, or voice.

Built by Shivam Sheth, a B.Tech CSE student at Dr. Ambedkar Institute of Technology for Divyangjan (Dr. AITD), Kanpur, where accessibility is part of everyday campus life.

## The problem

Information about UDID cards, scholarships, railway concessions, exam scribes and assistive-device schemes exists, but it is scattered across portals, mostly in English, and rarely designed for screen readers, low vision, or Hindi-first users. On campus, a student using a wheelchair often cannot tell in advance which route is step-free. DivyaSetu brings guidance, checklists and route planning into one accessible place.

## Who it serves

Divyangjan students first — and by design, anyone who benefits from large text, high contrast, Hindi language support, or voice interaction.

## Features

- **Accessibility settings that persist**: Hindi/English toggle, three text sizes, high-contrast theme, reduced-motion toggle — saved in `localStorage`.
- **Text-to-speech** readout of guides and routes using `speechSynthesis`, choosing a Hindi or English voice where the browser provides one.
- **Voice input** for the help-request location via the Web Speech API, with a clear typed fallback when unsupported.
- **✨ Gemini se samjhao (Explain with Gemini)** — ask any question about a service guide in Hindi or English and the **Google Gemini API** (`gemini-2.5-flash`, `generativelanguage.googleapis.com` `generateContent`) explains it in simple, step-by-step words, grounded only in the guide text with an explicit instruction never to invent fees, deadlines or official links; the answer can be read aloud with text-to-speech. Bring-your-own-key: the student enters their own free Gemini API key (from aistudio.google.com/apikey), it stays only in their browser's `localStorage`, and it is sent only to Google's Gemini endpoint. The rest of DivyaSetu works fully without a key.
- **Public service guides** (UDID card, scholarships, railway concession, exam scribe/extra time, assistive-device schemes): who is eligible, step-by-step process, interactive document checklist with progress, and where to apply — in Hindi and English.
- **Accessible campus route planner** over sample campus data: prefers step-free paths (ramps/lifts/level routes) even when longer, shows per-location ramp/lift/accessible-washroom info.
- **Help request form** with large touch targets, saved locally in this demo.
- **Home dashboard**: overall document-checklist progress and current accessibility settings.

## Accessibility design decisions

- Skip-to-content link, semantic landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`), labelled controls, `aria-pressed` toggles, `aria-live` announcements, and a labelled progress bar.
- Full keyboard navigation with a thick, high-visibility `:focus-visible` outline.
- Minimum 48–52px touch targets; checkboxes are large and wrapped in full-row labels.
- Reduced motion respected both from the OS (`prefers-reduced-motion`) and an in-app toggle.
- Language switch also updates the document `lang` attribute so screen readers pronounce Hindi correctly.
- Respectful language throughout: "Divyangjan / persons with disabilities", capability-focused, never pity framing.

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS 3 · Vitest · Google Gemini API (`gemini-2.5-flash`, bring-your-own-key) · Web Speech APIs · `localStorage` (no backend; no bundled API key)

## How to run

```bash
npm install
npm run dev      # local development
npm test         # unit tests (settings, checklist, route planner, Gemini integration)
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Architecture

```
src/
  App.tsx                 UI composition (dashboard, guides, routes, help)
  components/SettingsBar  accessibility settings controls
  data/content.ts         bilingual service guides (guidance content)
  i18n.ts                 Hindi/English UI strings
  lib/settings.ts         settings types, parsing, font scale, speech locale
  lib/checklist.ts        checklist state + progress (pure, tested)
  lib/routes.ts           sample campus graph + step-free route planner (pure, tested)
  lib/gemini.ts           Google Gemini API integration — prompt, response parsing, API call (tested)
```

Route planning uses Dijkstra's algorithm where every non-step-free segment carries a large cost penalty, so a longer ramp/lift route always beats a stair shortcut; stairs are used only when no step-free alternative exists.

## Honest limitations

- Campus locations/routes are **sample data** for demonstration — a college should replace them with its real map and accessibility audit.
- Service guides are **guidance, not official advice**: no official URLs, fees or deadlines are stated, because they change. Always verify on the official portal.
- Speech recognition/synthesis quality and Hindi voice availability **vary by browser**; typing always works as a fallback.
- Help requests are stored only in the browser in this demo; a real deployment would send them to a campus help desk.
- The Gemini feature needs the student's own free Gemini API key and an internet connection; without a key, every other feature still works. Gemini answers are grounded in the guide text, but students should still verify official details on the official portal.

## Future scope

- Real campus data import (locations, ramps, lifts, washrooms) with an admin editor.
- Official-portal deep links maintained per scheme, with last-verified dates.
- Sign-language video guides, screen-reader-tested flows with Divyangjan student testers.
- Backend help-desk queue with status tracking and notifications.
- Offline PWA support for low-connectivity areas.

## Interview talking points

- **Why this project**: studying at Dr. AITD, an institute for Divyangjan students, showed me that the barrier is usually information design, not ability. I built the tool I saw students needed.
- **Accessibility is the feature, not an afterthought**: settings, keyboard support, ARIA, Hindi TTS and voice input were designed first, then content was fitted into them.
- **Explainable route planning**: a penalty-based Dijkstra makes the trade-off explicit — step-free first, distance second — and it is unit-tested (e.g. Gate → CSE Block avoids the stair shortcut).
- **Honest content design**: I deliberately omitted official URLs/fees/deadlines and labelled guidance clearly, because wrong specifics harm users more than a pointer to verify.
- **What I would do next**: test with Divyangjan students, replace sample campus data with a real accessibility audit, and add a help-desk backend.

## License

MIT © 2026 Shivam Sheth
