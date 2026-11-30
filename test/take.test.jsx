import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';
import { fakeApi } from './fakeApi.js';

const KEY = 'zf_test_key_ines';
const project = { id: 7, title: 'Tide Tables', license: 'MIT' };
const BOARD = {
  data: [
    { id: 3, title: 'Draw the harbour', brief: 'Done when merged.', role: 'art', size: 'S', status: 'OPEN', project },
    { id: 5, title: 'Tide engine', brief: 'Done when tested.', role: 'code', size: 'L', status: 'OPEN', project },
  ],
  meta: { page: 1, limit: 20, total: 2 },
};
const NEWCOMER = { volunteer: { id: 5, nickname: 'ines', trustLevel: 0, isCurator: false, approved: 0 }, missions: [], projects: [], reviewQueue: [] };

let api;
const user = userEvent.setup();

beforeEach(() => {
  localStorage.clear();
  api = fakeApi({ 'GET /missions': BOARD, 'GET /me': NEWCOMER, 'PATCH /missions/3/take': { id: 3, status: 'TAKEN' } });
  vi.stubGlobal('fetch', api.fetch);
});

afterEach(() => vi.unstubAllGlobals());

const visitBoard = () => {
  window.history.pushState({}, '', '/missions');
  return render(<App />);
};

describe('taking a mission', () => {
  it('without a key the board points to the desk instead of a take button', async () => {
    visitBoard();
    const card = await screen.findByRole('article', { name: 'Draw the harbour' });
    expect(within(card).queryByRole('button', { name: 'Take it' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Get a key to take missions' })).toHaveAttribute('href', '/me');
  });

  it('a newcomer takes an S mission after accepting its licence', async () => {
    localStorage.setItem('zf.key', KEY);
    visitBoard();
    const card = await screen.findByRole('article', { name: 'Draw the harbour' });
    const take = await within(card).findByRole('button', { name: 'Take it' });
    expect(take).toBeDisabled();
    await user.click(within(card).getByLabelText('I accept the MIT licence for this work'));
    await user.click(take);
    const call = api.last('PATCH', '/missions/3/take');
    expect(call).toMatchObject({ key: KEY, body: { acceptLicense: true } });
    expect(await within(card).findByRole('status')).toHaveTextContent('Taken. It is on your desk.');
  });

  it('after taking, the board asks again and the square leaves it', async () => {
    localStorage.setItem('zf.key', KEY);
    let isTaken = false;
    api = fakeApi({
      'GET /missions': () => ({ status: 200, body: isTaken ? { data: BOARD.data.slice(1), meta: { ...BOARD.meta, total: 1 } } : BOARD }),
      'GET /me': NEWCOMER,
      'PATCH /missions/3/take': () => { isTaken = true; return { status: 200, body: { id: 3, status: 'TAKEN' } }; },
    });
    vi.stubGlobal('fetch', api.fetch);
    visitBoard();
    const card = await screen.findByRole('article', { name: 'Draw the harbour' });
    await user.click(await within(card).findByLabelText('I accept the MIT licence for this work'));
    await user.click(within(card).getByRole('button', { name: 'Take it' }));
    await waitFor(() => expect(screen.queryByRole('article', { name: 'Draw the harbour' })).toBeNull());
    expect(api.calls.filter((c) => c.method === 'GET' && c.path === '/missions')).toHaveLength(2);
  });

  it('a take the API refuses shows why', async () => {
    localStorage.setItem('zf.key', KEY);
    api = fakeApi({
      'GET /missions': BOARD,
      'GET /me': NEWCOMER,
      'PATCH /missions/3/take': () => ({ status: 409, body: { code: 'TOO_MANY_ACTIVE', message: 'Deliver what you hold first.' } }),
    });
    vi.stubGlobal('fetch', api.fetch);
    visitBoard();
    const card = await screen.findByRole('article', { name: 'Draw the harbour' });
    await user.click(await within(card).findByLabelText('I accept the MIT licence for this work'));
    await user.click(within(card).getByRole('button', { name: 'Take it' }));
    expect(await within(card).findByRole('alert')).toHaveTextContent('Deliver what you hold first.');
  });

  it('a stored key the API no longer knows points back to the desk', async () => {
    localStorage.setItem('zf.key', 'zf_rotated_elsewhere');
    api = fakeApi({
      'GET /missions': BOARD,
      'GET /me': () => ({ status: 403, body: { code: 'INVALID_KEY', message: 'This key is not valid.' } }),
    });
    vi.stubGlobal('fetch', api.fetch);
    visitBoard();
    const link = await screen.findByRole('link', { name: 'Your key is no longer valid: get a new one' });
    expect(link).toHaveAttribute('href', '/me');
  });

  it('sizes above the level are greyed with the level that unlocks them', async () => {
    localStorage.setItem('zf.key', KEY);
    visitBoard();
    const locked = await screen.findByRole('article', { name: 'Tide engine' });
    expect(await within(locked).findByText('Unlocks at level 2')).toBeInTheDocument();
    expect(within(locked).queryByRole('button', { name: 'Take it' })).toBeNull();
    expect(locked).toHaveClass('is-locked');
  });
});

describe('drafts', () => {
  it('the captain puts a draft on the board from the project page', async () => {
    const CAPTAIN_KEY = 'zf_test_key_captain';
    const captainDesk = { ...NEWCOMER, volunteer: { ...NEWCOMER.volunteer, id: 1, nickname: 'oriel', trustLevel: 3 } };
    api = fakeApi({
      'GET /me': captainDesk,
      'GET /projects/7': { id: 7, title: 'Tide Tables', pitch: 'Tides for sailors.', license: 'MIT', homeUrl: 'https://github.com/zero-frontier/tide-tables', category: { id: 1, name: 'Tools' }, captain: { id: 1, nickname: 'oriel' }, counts: {} },
      'GET /projects/7/missions': [{ id: 11, title: 'Moon phases', brief: 'Done when merged.', role: 'code', size: 'S', status: 'DRAFT' }],
      'GET /projects/7/credits': {},
      'PATCH /missions/11/open': { id: 11, status: 'OPEN' },
    });
    vi.stubGlobal('fetch', api.fetch);
    localStorage.setItem('zf.key', CAPTAIN_KEY);
    window.history.pushState({}, '', '/projects/7');
    render(<App />);

    const draft = await screen.findByRole('article', { name: 'Moon phases' });
    expect(api.last('GET', '/projects/7/missions').key).toBe(CAPTAIN_KEY);
    await user.click(await within(draft).findByRole('button', { name: 'Put it on the board' }));
    expect(api.last('PATCH', '/missions/11/open').key).toBe(CAPTAIN_KEY);
  });
});
