/** Document checklist state: map of item id -> done. Pure helpers, easily tested. */
export type ChecklistState = Record<string, boolean>;

export function toggleItem(state: ChecklistState, itemId: string): ChecklistState {
  return { ...state, [itemId]: !state[itemId] };
}

export function progressPercent(state: ChecklistState, itemIds: string[]): number {
  if (itemIds.length === 0) return 0;
  const done = itemIds.filter((id) => state[id]).length;
  return Math.round((done / itemIds.length) * 100);
}

export function overallProgress(
  state: ChecklistState,
  services: { documents: { id: string }[] }[],
): { done: number; total: number; percent: number } {
  const ids = services.flatMap((s) => s.documents.map((d) => d.id));
  const done = ids.filter((id) => state[id]).length;
  return { done, total: ids.length, percent: progressPercent(state, ids) };
}

export function parseChecklist(raw: string | null): ChecklistState {
  if (!raw) return {};
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    const out: ChecklistState = {};
    for (const [k, val] of Object.entries(v)) if (val === true) out[k] = true;
    return out;
  } catch {
    return {};
  }
}
