import { describe, it, expect } from 'vitest';
import { snapshotOf, changesSince } from '../src/me/sinceLastVisit.js';

const desk = (trustLevel, missions) => ({ volunteer: { trustLevel }, missions });

describe('since your last visit', () => {
  it('a first visit has nothing to report', () => {
    expect(changesSince(null, desk(0, [{ id: 1, title: 'A', status: 'TAKEN' }]))).toEqual([]);
  });

  it('reports approvals, reopenings with their note, and a level up', () => {
    const before = snapshotOf(desk(0, [
      { id: 1, title: 'Harbour', status: 'IN_REVIEW' },
      { id: 2, title: 'Legend', status: 'IN_REVIEW' },
    ]));
    const now = desk(1, [
      { id: 1, title: 'Harbour', status: 'DONE' },
      { id: 2, title: 'Legend', status: 'TAKEN', reviewNote: 'The PNG is missing.' },
    ]);
    expect(changesSince(before, now)).toEqual([
      { type: 'approved', title: 'Harbour' },
      { type: 'reopened', title: 'Legend', note: 'The PNG is missing.' },
      { type: 'levelUp', level: 1 },
    ]);
  });

  it('a mission that did not move says nothing', () => {
    const state = desk(0, [{ id: 1, title: 'A', status: 'TAKEN' }]);
    expect(changesSince(snapshotOf(state), state)).toEqual([]);
  });
});
