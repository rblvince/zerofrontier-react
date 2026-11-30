import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';

// A fake API: each path answers from this table; anything else is a 404.
const ROUTES = {
  '/categories': [{ id: 1, name: 'Tools', projectCount: 1 }, { id: 2, name: 'Games', projectCount: 1 }],
  '/projects': {
    data: [{ id: 7, title: 'Tide Tables', pitch: 'Tides for small harbours.', language: 'en', license: 'MIT', category: 'Tools', captain: 'mara', openMissions: 2 }],
    meta: { page: 1, limit: 20, total: 1 },
  },
  '/missions': {
    data: [{ id: 3, title: 'Draw the harbour', brief: 'Done when the PNG is merged.', role: 'art', size: 'S', status: 'OPEN', project: { id: 7, title: 'Tide Tables', license: 'MIT' } }],
    meta: { page: 1, limit: 20, total: 1 },
  },
  '/projects/7': {
    id: 7, title: 'Tide Tables', pitch: 'Tides for small harbours.', description: 'A printable tide table.', language: 'en',
    license: 'MIT', homeUrl: 'https://github.com/zero-frontier/tide-tables', category: { id: 1, name: 'Tools' },
    captain: { id: 2, nickname: 'mara' }, counts: { OPEN: 1, TAKEN: 0, IN_REVIEW: 0, DONE: 1 }, waitingSince: null,
  },
  '/projects/7/missions': [
    { id: 3, title: 'Draw the harbour', brief: 'Done when the PNG is merged.', role: 'art', size: 'S', status: 'OPEN', dueAt: null, volunteer: null, deliveryUrl: null },
    { id: 4, title: 'Tide maths', brief: 'Done when the tests pass.', role: 'code', size: 'M', status: 'DONE', dueAt: null, volunteer: 'tomas', deliveryUrl: 'https://github.com/zero-frontier/tide-tables/pull/1' },
  ],
  '/projects/7/credits': { code: ['tomas'] },
};

let fetchMock;
const requested = () => fetchMock.mock.calls.map(([url]) => new URL(url));

beforeEach(() => {
  fetchMock = vi.fn(async (url) => {
    const { pathname } = new URL(url);
    const body = ROUTES[pathname];
    if (!body) return { ok: false, status: 404, json: async () => ({ code: 'NOT_FOUND', message: 'Nothing here.' }) };
    return { ok: true, status: 200, json: async () => body };
  });
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => vi.unstubAllGlobals());

function visit(path) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

describe('Missions page', () => {
  it('lists the open missions with their project', async () => {
    visit('/missions');
    const item = await screen.findByRole('article', { name: 'Draw the harbour' });
    expect(within(item).getByRole('link', { name: 'Tide Tables' })).toHaveAttribute('href', '/projects/7');
    expect(item).toHaveTextContent('art');
  });

  it('filtering by size asks the API again and keeps it in the address', async () => {
    visit('/missions');
    await screen.findByRole('article', { name: 'Draw the harbour' });
    await userEvent.selectOptions(screen.getByLabelText('Size'), 'S');
    await screen.findByRole('article', { name: 'Draw the harbour' });
    expect(requested().at(-1).searchParams.get('size')).toBe('S');
    expect(window.location.search).toBe('?size=S');
  });
});

describe('Projects page', () => {
  it('lists the published projects and offers the categories as filters', async () => {
    visit('/projects');
    expect(await screen.findByRole('link', { name: 'Tide Tables' })).toHaveAttribute('href', '/projects/7');
    expect(await screen.findByRole('option', { name: 'Games' })).toBeInTheDocument();
  });

  it('a category filter from the address reaches the API', async () => {
    visit('/projects?category=Tools');
    await screen.findByRole('link', { name: 'Tide Tables' });
    const call = requested().find((u) => u.pathname === '/projects');
    expect(call.searchParams.get('category')).toBe('Tools');
  });
});

describe('Project page', () => {
  it('shows the detail, the board and the credits', async () => {
    visit('/projects/7');
    expect(await screen.findByRole('heading', { level: 1, name: 'Tide Tables' })).toBeInTheDocument();
    expect(screen.getByText('A printable tide table.')).toBeInTheDocument();
    expect(await screen.findByRole('article', { name: 'Tide maths' })).toBeInTheDocument();
    const credits = await screen.findByRole('region', { name: 'Credits' });
    expect(credits).toHaveTextContent('tomas');
  });

  it('an unknown project says so instead of spinning', async () => {
    visit('/projects/99');
    expect(await screen.findByRole('alert')).toHaveTextContent('Nothing here.');
  });
});

describe('when the API is down', () => {
  it('the page shows the failure, not an empty list', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    visit('/missions');
    expect(await screen.findByRole('alert')).toHaveTextContent('The API did not answer');
  });
});
