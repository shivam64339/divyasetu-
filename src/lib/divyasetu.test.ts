import { describe, expect, it } from "vitest";
import { parseSettings, DEFAULT_SETTINGS, speechLang } from "./settings";
import { toggleItem, progressPercent, overallProgress, parseChecklist } from "./checklist";
import { findRoute } from "./routes";

describe("settings", () => {
  it("falls back to defaults for missing or invalid data", () => {
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("not json")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{"language":"xx","fontSize":"huge"}')).toEqual(DEFAULT_SETTINGS);
  });
  it("keeps valid persisted values", () => {
    const s = parseSettings('{"language":"hi","fontSize":"large","highContrast":true,"reducedMotion":true}');
    expect(s).toEqual({ language: "hi", fontSize: "large", highContrast: true, reducedMotion: true });
  });
  it("maps language to speech locale", () => {
    expect(speechLang("hi")).toBe("hi-IN");
    expect(speechLang("en")).toBe("en-IN");
  });
});

describe("checklist", () => {
  it("toggles items without mutating the original", () => {
    const a = toggleItem({}, "udid-photo");
    expect(a["udid-photo"]).toBe(true);
    expect(toggleItem(a, "udid-photo")["udid-photo"]).toBe(false);
  });
  it("computes progress percent", () => {
    expect(progressPercent({ a: true }, ["a", "b"])).toBe(50);
    expect(progressPercent({}, [])).toBe(0);
  });
  it("computes overall progress across services", () => {
    const services = [{ documents: [{ id: "a" }, { id: "b" }] }, { documents: [{ id: "c" }] }];
    expect(overallProgress({ a: true, c: true }, services)).toEqual({ done: 2, total: 3, percent: 67 });
  });
  it("parses only true values", () => {
    expect(parseChecklist('{"a":true,"b":false,"c":"yes"}')).toEqual({ a: true });
    expect(parseChecklist(null)).toEqual({});
  });
});

describe("route planner", () => {
  it("prefers a longer step-free route over a stair shortcut", () => {
    const r = findRoute("gate", "cse");
    expect(r).not.toBeNull();
    expect(r!.fullyStepFree).toBe(true);
    expect(r!.path).toEqual(["gate", "admin", "library", "cse"]);
    expect(r!.totalDistanceM).toBe(230);
  });
  it("reaches the auditorium via the side ramp, not the stairs", () => {
    const r = findRoute("library", "auditorium");
    expect(r!.fullyStepFree).toBe(true);
    expect(r!.path).toEqual(["library", "admin", "canteen", "auditorium"]);
  });
  it("handles same start and destination", () => {
    expect(findRoute("gate", "gate")).toEqual({ path: ["gate"], segments: [], totalDistanceM: 0, fullyStepFree: true });
  });
  it("returns null for unknown locations", () => {
    expect(findRoute("gate", "nowhere")).toBeNull();
  });
});
