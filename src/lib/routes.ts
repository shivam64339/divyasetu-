/**
 * Accessible campus route planning over SAMPLE data.
 * A college can replace CAMPUS_LOCATIONS / CAMPUS_EDGES with its real map data;
 * the planning logic stays the same.
 *
 * Cost model: distance in metres, plus a large penalty for any segment that is
 * not step-free, so the planner strongly prefers ramps/lifts/level paths and
 * only uses stairs when no step-free alternative exists.
 */
export interface CampusLocation {
  id: string;
  nameEn: string;
  nameHi: string;
  ramp: boolean;
  lift: boolean;
  accessibleWashroom: boolean;
}

export interface CampusEdge {
  from: string;
  to: string;
  distanceM: number;
  stepFree: boolean;
  noteEn: string;
  noteHi: string;
}

export const NON_STEP_FREE_PENALTY = 100_000;

export const CAMPUS_LOCATIONS: CampusLocation[] = [
  { id: "gate", nameEn: "Main Gate", nameHi: "मुख्य द्वार", ramp: true, lift: false, accessibleWashroom: true },
  { id: "admin", nameEn: "Admin Block", nameHi: "प्रशासनिक भवन", ramp: true, lift: true, accessibleWashroom: true },
  { id: "library", nameEn: "Library", nameHi: "पुस्तकालय", ramp: true, lift: true, accessibleWashroom: true },
  { id: "cse", nameEn: "CSE Block", nameHi: "सीएसई भवन", ramp: true, lift: true, accessibleWashroom: false },
  { id: "canteen", nameEn: "Canteen", nameHi: "कैंटीन", ramp: true, lift: false, accessibleWashroom: true },
  { id: "hostel", nameEn: "Hostel", nameHi: "छात्रावास", ramp: true, lift: false, accessibleWashroom: true },
  { id: "auditorium", nameEn: "Auditorium", nameHi: "सभागार", ramp: false, lift: false, accessibleWashroom: false },
  { id: "sports", nameEn: "Sports Ground", nameHi: "खेल मैदान", ramp: true, lift: false, accessibleWashroom: false },
];

export const CAMPUS_EDGES: CampusEdge[] = [
  { from: "gate", to: "admin", distanceM: 80, stepFree: true, noteEn: "Level paved path", noteHi: "समतल पक्का रास्ता" },
  { from: "admin", to: "library", distanceM: 60, stepFree: true, noteEn: "Ramp at library entrance", noteHi: "पुस्तकालय प्रवेश पर रैंप" },
  { from: "library", to: "cse", distanceM: 90, stepFree: true, noteEn: "Covered level corridor", noteHi: "ढका हुआ समतल गलियारा" },
  { from: "gate", to: "cse", distanceM: 120, stepFree: false, noteEn: "Shortcut with stairs", noteHi: "सीढ़ियों वाला छोटा रास्ता" },
  { from: "admin", to: "canteen", distanceM: 70, stepFree: true, noteEn: "Level path, wide doors", noteHi: "समतल रास्ता, चौड़े दरवाज़े" },
  { from: "canteen", to: "hostel", distanceM: 150, stepFree: true, noteEn: "Paved path with resting benches", noteHi: "बैठने की जगह सहित पक्का रास्ता" },
  { from: "library", to: "auditorium", distanceM: 50, stepFree: false, noteEn: "Stairs only at entrance", noteHi: "प्रवेश पर केवल सीढ़ियाँ" },
  { from: "canteen", to: "auditorium", distanceM: 110, stepFree: true, noteEn: "Side ramp entrance", noteHi: "पार्श्व रैंप प्रवेश" },
  { from: "hostel", to: "sports", distanceM: 100, stepFree: true, noteEn: "Level ground path", noteHi: "समतल मैदानी रास्ता" },
  { from: "cse", to: "sports", distanceM: 180, stepFree: true, noteEn: "Long level path", noteHi: "लंबा समतल रास्ता" },
];

export interface RouteResult {
  path: string[];
  segments: CampusEdge[];
  totalDistanceM: number;
  fullyStepFree: boolean;
}

/** Dijkstra over the campus graph with a heavy penalty for non-step-free segments. */
export function findRoute(
  fromId: string,
  toId: string,
  edges: CampusEdge[] = CAMPUS_EDGES,
): RouteResult | null {
  if (fromId === toId) return { path: [fromId], segments: [], totalDistanceM: 0, fullyStepFree: true };
  const adj = new Map<string, { to: string; edge: CampusEdge }[]>();
  for (const e of edges) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    if (!adj.has(e.to)) adj.set(e.to, []);
    adj.get(e.from)!.push({ to: e.to, edge: e });
    adj.get(e.to)!.push({ to: e.from, edge: e });
  }
  const dist = new Map<string, number>([[fromId, 0]]);
  const prev = new Map<string, { node: string; edge: CampusEdge }>();
  const visited = new Set<string>();
  while (true) {
    let current: string | null = null;
    let best = Infinity;
    for (const [node, d] of dist) {
      if (!visited.has(node) && d < best) { best = d; current = node; }
    }
    if (current === null) break;
    if (current === toId) break;
    visited.add(current);
    for (const { to, edge } of adj.get(current) ?? []) {
      const cost = best + edge.distanceM + (edge.stepFree ? 0 : NON_STEP_FREE_PENALTY);
      if (cost < (dist.get(to) ?? Infinity)) {
        dist.set(to, cost);
        prev.set(to, { node: current, edge });
      }
    }
  }
  if (!dist.has(toId)) return null;
  const path: string[] = [toId];
  const segments: CampusEdge[] = [];
  let node = toId;
  while (node !== fromId) {
    const p = prev.get(node);
    if (!p) return null;
    segments.unshift(p.edge);
    path.unshift(p.node);
    node = p.node;
  }
  return {
    path,
    segments,
    totalDistanceM: segments.reduce((sum, e) => sum + e.distanceM, 0),
    fullyStepFree: segments.every((e) => e.stepFree),
  };
}
