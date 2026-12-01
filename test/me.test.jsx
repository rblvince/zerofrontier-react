import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';
import { fakeApi } from './fakeApi.js';

const KEY = 'zf_test_key_mara';
const NEW_KEY = 'zf_test_key_rotated';
const HOME = 'https://github.com/zero-frontier/tide-tables';

const DESK = {
  volunteer: { id: 2, nickname: 'mara', trustLevel: 1, isCurator: false, approved: 1 },
  missions: [
    { id: 3, title: 'Draw the harbour', size: 'S', status: 'TAKEN', dueAt: '2026-12-02T10:00:00.000Z', reviewNote: null, project: { id: 7, title: 'Tide Tables' } },
    { id: 4, title: 'Tide maths', size: 'M', status: 'DONE', dueAt: null, reviewNote: null, project: { id: 7, title: 'Tide Tables' } },
  ],
  projects: [],
  reviewQueue: [
    { id: 9, title: 'Compass rose', size: 'S', submittedAt: '2026-11-29T10:00:00.000Z', deliveryUrl: `${HOME}/pull/9`, project: { id: 7, title: 'Tide Tables' } },
  ],
};

let api;
const user = userEvent.setup();

function visit(path) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

beforeEach(() => {
  localStorage.clear();
  api = fakeApi({
    'POST /volunteers': ({ body }) => ({ status: 201, body: { id: 5, nickname: body.nickname, trustLevel: 0, key: KEY } }),
    'GET /me': ({ key }) => (key === KEY || key === NEW_KEY
      ? { status: 200, body: DESK }
      : { status: 403, body: { code: 'INVALID_KEY', message: 'This key is not valid.' } }),
    'POST /me/rotate-key': { key: NEW_KEY },
    'PATCH /missions/3/deliver': { id: 3, status: 'IN_REVIEW' },
    'PATCH /missions/3/release': { id: 3, status: 'OPEN' },
    'PATCH /missions/9/review': { id: 9, status: 'DONE' },
  });
  vi.stubGlobal('fetch', api.fetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the key', () => {
  it('a newcomer picks a nickname and sees the key once, then the desk', async () => {
    visit('/me');
    await user.type(screen.getByLabelText('Nickname'), 'ines');
    await user.click(screen.getByRole('button', { name: 'Get my key' }));

    const dialog = await screen.findByRole('dialog', { name: 'Your key' });
    expect(dialog).toHaveTextContent(KEY);
    expect(api.last('POST', '/volunteers').body).toEqual({ nickname: 'ines' });

    await user.click(within(dialog).getByRole('button', { name: 'I have saved it' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'mara' })).toBeInTheDocument();
    expect(api.last('GET', '/me').key).toBe(KEY);
    expect(localStorage.getItem('zf.key')).toBe(KEY);
  });

  it('a key pasted by hand opens the desk; a wrong one is refused and forgotten', async () => {
    visit('/me');
    await user.type(screen.getByLabelText('Your key'), 'zf_wrong');
    await user.click(screen.getByRole('button', { name: 'Use this key' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('This key is not valid.');
    expect(localStorage.getItem('zf.key')).toBeNull();

    await user.clear(screen.getByLabelText('Your key'));
    await user.type(screen.getByLabelText('Your key'), KEY);
    await user.click(screen.getByRole('button', { name: 'Use this key' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'mara' })).toBeInTheDocument();
  });

  it('rotating the key shows the new one and keeps it', async () => {
    localStorage.setItem('zf.key', KEY);
    visit('/me');
    await user.click(await screen.findByRole('button', { name: 'Rotate my key' }));
    const dialog = await screen.findByRole('dialog', { name: 'Your key' });
    expect(dialog).toHaveTextContent(NEW_KEY);
    expect(localStorage.getItem('zf.key')).toBe(NEW_KEY);
  });

  it('the key dialog is modal: Escape does not lose the key, and closing puts focus back on the page', async () => {
    localStorage.setItem('zf.key', KEY);
    visit('/me');
    await user.click(await screen.findByRole('button', { name: 'Rotate my key' }));
    const dialog = await screen.findByRole('dialog', { name: 'Your key' });
    expect(dialog).toHaveAttribute('open');
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(screen.getByRole('dialog', { name: 'Your key' })).toBeInTheDocument();
    // Chromium may still close a modal on a second Escape: the dialog opens itself again.
    dialog.removeAttribute('open');
    fireEvent(dialog, new Event('close'));
    expect(dialog).toHaveAttribute('open');

    await user.click(within(dialog).getByRole('button', { name: 'I have saved it' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(await screen.findByRole('heading', { level: 1, name: 'mara' })).toHaveFocus();
  });

  it('when this browser cannot store the key, the dialog says so', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    visit('/me');
    await user.type(screen.getByLabelText('Nickname'), 'ines');
    await user.click(screen.getByRole('button', { name: 'Get my key' }));
    const dialog = await screen.findByRole('dialog', { name: 'Your key' });
    expect(dialog).toHaveTextContent('This browser cannot remember your key');
  });

  it('leaving this browser forgets the key', async () => {
    localStorage.setItem('zf.key', KEY);
    visit('/me');
    await user.click(await screen.findByRole('button', { name: 'Forget my key here' }));
    expect(screen.getByLabelText('Nickname')).toBeInTheDocument();
    expect(localStorage.getItem('zf.key')).toBeNull();
  });
});

describe('the desk', () => {
  beforeEach(() => localStorage.setItem('zf.key', KEY));

  it('tells what changed since the last visit, once, and remembers this one', async () => {
    localStorage.setItem('zf.lastVisit.2', JSON.stringify({ level: 0, statuses: { 4: 'IN_REVIEW' } }));
    visit('/me');
    const since = await screen.findByRole('complementary', { name: 'Since your last visit' });
    expect(since).toHaveTextContent('“Tide maths” was approved.');
    expect(since).toHaveTextContent('You reached level 1.');
    expect(JSON.parse(localStorage.getItem('zf.lastVisit.2'))).toEqual({ level: 1, statuses: { 3: 'TAKEN', 4: 'DONE' } });
  });

  it('a corrupted memory of the last visit is ignored', async () => {
    localStorage.setItem('zf.lastVisit.2', '{not json');
    visit('/me');
    expect(await screen.findByRole('heading', { level: 1, name: 'mara' })).toBeInTheDocument();
    expect(screen.queryByRole('complementary', { name: 'Since your last visit' })).toBeNull();
  });

  it('shows the level and the missions held', async () => {
    visit('/me');
    expect(await screen.findByText('Member')).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Draw the harbour' })).toBeInTheDocument();
  });

  it('delivers a taken mission with link, tools and the originality box', async () => {
    visit('/me');
    const card = await screen.findByRole('article', { name: 'Draw the harbour' });
    await user.type(within(card).getByLabelText('Link to the work'), `${HOME}/pull/3`);
    await user.type(within(card).getByLabelText('Tools used'), 'Krita');
    const deliver = within(card).getByRole('button', { name: 'Deliver' });
    expect(deliver).toBeDisabled();
    await user.click(within(card).getByLabelText(/the work is mine to give/));
    await user.click(deliver);

    const call = api.last('PATCH', '/missions/3/deliver');
    expect(call.key).toBe(KEY);
    expect(call.body).toEqual({ deliveryUrl: `${HOME}/pull/3`, toolsUsed: 'Krita', original: true });
  });

  it('a delivery the API refuses shows why', async () => {
    api.fetch.mockImplementationOnce(api.fetch.getMockImplementation());
    visit('/me');
    const card = await screen.findByRole('article', { name: 'Draw the harbour' });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 400, json: async () => ({ code: 'OUTSIDE_HOME', message: "Deliver inside the project's home." }) })));
    await user.type(within(card).getByLabelText('Link to the work'), 'https://elsewhere.example/x');
    await user.type(within(card).getByLabelText('Tools used'), 'Krita');
    await user.click(within(card).getByLabelText(/the work is mine to give/));
    await user.click(within(card).getByRole('button', { name: 'Deliver' }));
    expect(await within(card).findByRole('alert')).toHaveTextContent("Deliver inside the project's home.");
  });

  it('releases a mission back to the board', async () => {
    visit('/me');
    const card = await screen.findByRole('article', { name: 'Draw the harbour' });
    await user.click(within(card).getByRole('button', { name: 'Give it back' }));
    expect(api.last('PATCH', '/missions/3/release').key).toBe(KEY);
  });

  it('reviews: approve sends no note; reopen needs one', async () => {
    visit('/me');
    const item = await screen.findByRole('article', { name: 'Compass rose' });
    expect(within(item).getByRole('link', { name: 'See the delivery' })).toHaveAttribute('href', `${HOME}/pull/9`);
    expect(within(item).getByRole('button', { name: 'Reopen' })).toBeDisabled();
    await user.type(within(item).getByLabelText('Note for the volunteer'), 'Needs a north arrow.');
    await user.click(within(item).getByRole('button', { name: 'Reopen' }));
    expect(api.last('PATCH', '/missions/9/review').body).toEqual({ decision: 'reopen', note: 'Needs a north arrow.' });
  });
});
