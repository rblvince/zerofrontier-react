import { useEffect, useState } from 'react';
import { readItem, writeItem } from '../storage.js';
import { changesSince, snapshotOf } from './sinceLastVisit.js';

const itemFor = (volunteerId) => `zf.lastVisit.${volunteerId}`;

function readSnapshot(volunteerId) {
  try {
    return JSON.parse(readItem(itemFor(volunteerId)) ?? 'null');
  } catch {
    return null;
  }
}

/**
 * What changed since the desk was last seen in this browser, worked out once per visit and per
 * volunteer (during render, the first time their desk arrives); every answer becomes the memory for next time.
 * @param {object|null} desk the GET /me answer
 */
export function useSinceLastVisit(desk) {
  const [visit, setVisit] = useState({ volunteerId: null, changes: [] });
  const volunteerId = desk?.volunteer.id ?? null;

  if (volunteerId !== null && volunteerId !== visit.volunteerId) {
    setVisit({ volunteerId, changes: changesSince(readSnapshot(volunteerId), desk) });
  }

  useEffect(() => {
    if (desk) writeItem(itemFor(desk.volunteer.id), JSON.stringify(snapshotOf(desk)));
  }, [desk]);

  return volunteerId === visit.volunteerId ? visit.changes : [];
}
