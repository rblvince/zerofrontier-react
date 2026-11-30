import { describe, it, expect } from 'vitest';
import { isWebUrl } from '../src/lib/webUrl.js';
import { lockedUntil } from '../src/missions/lockedUntil.js';

describe('isWebUrl', () => {
  it('accepts https links', () => {
    expect(isWebUrl('https://github.com/zero-frontier/tide-tables')).toBe(true);
  });

  it.each(['http://example.com', 'javascript:alert(1)', 'data:text/html,x', 'not a url', '', null, undefined])(
    'refuses %s',
    (url) => expect(isWebUrl(url)).toBe(false),
  );
});

describe('lockedUntil', () => {
  const newcomer = { trustLevel: 0 };

  it('is null without a volunteer: the board is only greyed for someone', () => {
    expect(lockedUntil('L', null)).toBeNull();
  });

  it('is null for a size the level already unlocks', () => {
    expect(lockedUntil('S', newcomer)).toBeNull();
  });

  it('names the level a bigger size needs', () => {
    expect(lockedUntil('M', newcomer)).toBe(1);
    expect(lockedUntil('L', { trustLevel: 1 })).toBe(2);
  });
});
