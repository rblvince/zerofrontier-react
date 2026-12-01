import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';
import { fakeApi } from './fakeApi.js';

const KEY = 'zf_test_key_curator';
const CURATOR = { volunteer: { id: 2, nickname: 'vela', trustLevel: 3, isCurator: true, approved: 0 }, missions: [], projects: [], reviewQueue: [] };
const DESK = {
  unpublished: [
    { id: 9, title: 'Lighthouse Log', pitch: 'A log for keepers.', createdAt: '2026-11-20T10:00:00.000Z', captain: { id: 4, nickname: 'brina' }, missionCount: 4 },
  ],
  orphanedReviews: [
    {
      id: 31, title: 'Harbour map', size: 'S', submittedAt: '2026-11-10T10:00:00.000Z',
      deliveryUrl: 'https://github.com/zero-frontier/tide-tables/pull/3',
      project: { id: 7, title: 'Tide Tables', captain: { id: 1, nickname: 'oriel' } },
    },
  ],
  trusted: [{ id: 1, nickname: 'oriel', trustLevel: 3 }, { id: 8, nickname: 'marea', trustLevel: 2 }],
};
const EMPTY = { unpublished: [], orphanedReviews: [], trusted: [] };

let api;
const user = userEvent.setup();

const stub = (routes) => {
  api = fakeApi({ 'GET /me': CURATOR, 'GET /curator': DESK, ...routes });
  vi.stubGlobal('fetch', api.fetch);
};

beforeEach(() => {
  localStorage.clear();
  stub({});
});

afterEach(() => vi.unstubAllGlobals());

const visitCurator = () => {
  window.history.pushState({}, '', '/curator');
  return render(<App />);
};

describe('the curator desk', () => {
  it('without a key the page points to the desk', async () => {
    visitCurator();
    expect(await screen.findByRole('link', { name: 'Get a key to open the curator’s desk' })).toHaveAttribute('href', '/me');
    expect(api.calls.some((c) => c.path === '/curator')).toBe(false);
  });

  it('a volunteer who is not the curator reads why the desk stays closed', async () => {
    localStorage.setItem('zf.key', KEY);
    stub({ 'GET /curator': () => ({ status: 403, body: { code: 'NOT_ALLOWED', message: 'Only a curator can do this.' } }) });
    visitCurator();
    expect(await screen.findByRole('alert')).toHaveTextContent('Only a curator can do this.');
  });

  it('publishes a proposed project with the key, then reads the desk again', async () => {
    localStorage.setItem('zf.key', KEY);
    stub({ 'PATCH /projects/9/moderate': { id: 9, isPublished: true } });
    visitCurator();
    const item = await screen.findByRole('article', { name: 'Lighthouse Log' });
    expect(item).toHaveTextContent('A log for keepers.');
    expect(item).toHaveTextContent('brina');
    expect(item).toHaveTextContent('4 missions');
    await user.click(within(item).getByRole('button', { name: 'Publish' }));
    expect(api.last('PATCH', '/projects/9/moderate')).toMatchObject({ key: KEY, body: { isPublished: true } });
    await waitFor(() => expect(api.calls.filter((c) => c.path === '/curator')).toHaveLength(2));
  });

  it('an orphaned review links its delivery and hands the project to a trusted volunteer', async () => {
    localStorage.setItem('zf.key', KEY);
    stub({ 'PATCH /projects/7/captain': { id: 7, captain: { id: 8, nickname: 'marea' } } });
    visitCurator();
    const item = await screen.findByRole('article', { name: 'Harbour map' });
    expect(within(item).getByRole('link', { name: 'Tide Tables' })).toHaveAttribute('href', '/projects/7');
    expect(within(item).getByRole('link', { name: /See the delivery/ })).toHaveAttribute('href', DESK.orphanedReviews[0].deliveryUrl);
    expect(item).toHaveTextContent('Captain oriel');

    const heir = within(item).getByLabelText('Hand the project over to');
    expect(within(heir).queryByRole('option', { name: /oriel/ })).toBeNull();
    const handOver = within(item).getByRole('button', { name: 'Hand over' });
    expect(handOver).toBeDisabled();
    await user.selectOptions(heir, '8');
    await user.click(handOver);
    expect(api.last('PATCH', '/projects/7/captain')).toMatchObject({ key: KEY, body: { volunteerId: 8 } });
    await waitFor(() => expect(heir).toHaveValue(''));
    expect(handOver).toBeDisabled();
  });

  it('an empty desk says so', async () => {
    localStorage.setItem('zf.key', KEY);
    stub({ 'GET /curator': EMPTY });
    visitCurator();
    expect(await screen.findByText('Nothing waits to be published.')).toBeInTheDocument();
    expect(screen.getByText('No review has waited more than 7 days.')).toBeInTheDocument();
  });
});
