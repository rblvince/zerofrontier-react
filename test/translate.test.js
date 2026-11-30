import { describe, it, expect } from 'vitest';
import { translate } from '../src/i18n/translate.js';

const strings = {
  nav: { missions: 'Missions' },
  home: { open: '{count} missions open' },
};

describe('translate', () => {
  it('finds a nested key', () => {
    expect(translate(strings, 'nav.missions')).toBe('Missions');
  });

  it('fills the placeholders', () => {
    expect(translate(strings, 'home.open', { count: 12 })).toBe('12 missions open');
  });

  it('shows the key itself when a string is missing, so the gap is visible', () => {
    expect(translate(strings, 'nav.nowhere')).toBe('nav.nowhere');
  });

  it('does not treat a whole branch as a string', () => {
    expect(translate(strings, 'nav')).toBe('nav');
  });

  it('leaves a placeholder without a value untouched', () => {
    expect(translate(strings, 'home.open')).toBe('{count} missions open');
  });
});
