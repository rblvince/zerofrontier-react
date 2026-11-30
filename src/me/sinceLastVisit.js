// "Since your last visit" (SPEC §6): no email, so the desk compares itself with what it showed last time.

/**
 * What to remember of a desk for next time.
 * @param {{ volunteer: { trustLevel: number }, missions: Array<{ id: number, status: string }> }} desk
 * @returns {{ level: number, statuses: Record<number, string> }}
 */
export function snapshotOf({ volunteer, missions }) {
  return {
    level: volunteer.trustLevel,
    statuses: Object.fromEntries(missions.map(({ id, status }) => [id, status])),
  };
}

/**
 * @param {{ level: number, statuses: Record<number, string> } | null} before
 * @param {{ volunteer: { trustLevel: number }, missions: Array<{ id: number, title: string, status: string, reviewNote?: string|null }> }} desk
 * @returns {Array<{ type: 'approved'|'reopened'|'levelUp', title?: string, note?: string, level?: number }>}
 */
export function changesSince(before, { volunteer, missions }) {
  if (!before) return [];
  const wasInReview = (m) => before.statuses[m.id] === 'IN_REVIEW';
  const reviewed = missions.filter(wasInReview).flatMap((m) => {
    if (m.status === 'DONE') return [{ type: 'approved', title: m.title }];
    if (m.status === 'TAKEN') return [{ type: 'reopened', title: m.title, note: m.reviewNote }];
    return [];
  });
  const levelUp = volunteer.trustLevel > before.level ? [{ type: 'levelUp', level: volunteer.trustLevel }] : [];
  return [...reviewed, ...levelUp];
}
