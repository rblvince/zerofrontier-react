import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';
import { fakeApi } from './fakeApi.js';
import { countSmall } from '../src/propose/countSmall.js';

const KEY = 'zf_test_key_ines';
const CATEGORIES = [{ id: 1, name: 'Tools', projectCount: 2 }, { id: 4, name: 'Games', projectCount: 0 }];
const DESK = { volunteer: { id: 5, nickname: 'ines', trustLevel: 0, isCurator: false, approved: 0 }, missions: [], projects: [], reviewQueue: [] };

let api;
const user = userEvent.setup();

beforeEach(() => {
  localStorage.clear();
  api = fakeApi({
    'GET /categories': CATEGORIES,
    'GET /me': DESK,
    'POST /projects': () => ({ status: 201, body: { id: 9, title: 'Tide Tables', isPublished: false } }),
  });
  vi.stubGlobal('fetch', api.fetch);
});

afterEach(() => vi.unstubAllGlobals());

const visitPropose = () => {
  window.history.pushState({}, '', '/propose');
  return render(<App />);
};

// Long text is pasted, not typed key by key: what is under test is the form, not the keyboard.
async function fill(field, text) {
  await user.click(field);
  await user.paste(text);
}

const mission = (n) => screen.getByRole('group', { name: `Mission ${n}` });

async function fillProject() {
  await user.selectOptions(await screen.findByRole('option', { name: 'Games' }).then((o) => o.closest('select')), 'Games');
  await fill(screen.getByLabelText('Project title'), '  Tide Tables ');
  await fill(screen.getByLabelText('Pitch'), 'Tides for sailors.');
  await fill(screen.getByLabelText('Description'), 'A tide table for every harbour.');
  await user.selectOptions(screen.getByLabelText('Licence'), 'CC_BY_4');
  await fill(screen.getByLabelText('Home of the project'), 'https://github.com/zero-frontier/tide-tables');
}

async function fillMission(n, { title, brief, role = 'code', size = 'S' }) {
  const group = mission(n);
  await fill(within(group).getByLabelText('Title'), title);
  await fill(within(group).getByLabelText('Done when'), brief);
  await user.selectOptions(within(group).getByLabelText('Role'), role);
  await user.selectOptions(within(group).getByLabelText('Size'), size);
}

describe('countSmall', () => {
  it('is ready with at least three missions, half of them S', () => {
    expect(countSmall(['S', 'S', 'S'])).toEqual({ small: 3, total: 3, isReady: true });
    expect(countSmall(['S', 'M', 'S', 'L'])).toEqual({ small: 2, total: 4, isReady: true });
  });

  it('is not ready with too few missions or too few S', () => {
    expect(countSmall(['S', 'S']).isReady).toBe(false);
    expect(countSmall(['S', 'M', 'L']).isReady).toBe(false);
  });
});

describe('proposing a project', () => {
  it('without a key the page points to the desk instead of the form', async () => {
    visitPropose();
    expect(await screen.findByRole('link', { name: 'Get a key to propose a project' })).toHaveAttribute('href', '/me');
    expect(screen.queryByRole('button', { name: 'Propose it' })).toBeNull();
  });

  it('starts with three missions and counts the S ones live', async () => {
    localStorage.setItem('zf.key', KEY);
    visitPropose();
    const counter = await screen.findByRole('status');
    expect(counter).toHaveTextContent('S missions: 3 of 3 ✓');
    await user.selectOptions(within(mission(1)).getByLabelText('Size'), 'M');
    await user.selectOptions(within(mission(2)).getByLabelText('Size'), 'L');
    expect(counter).toHaveTextContent('S missions: 1 of 3');
    expect(counter).toHaveTextContent('At least 3 missions, half of them S.');
    expect(screen.getByRole('button', { name: 'Propose it' })).toBeDisabled();
  });

  it('adds and removes missions, never below three', async () => {
    localStorage.setItem('zf.key', KEY);
    visitPropose();
    await screen.findByRole('status');
    expect(within(mission(3)).queryByRole('button', { name: 'Remove' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Add a mission' }));
    expect(screen.getByRole('status')).toHaveTextContent('S missions: 4 of 4 ✓');
    await user.click(within(mission(4)).getByRole('button', { name: 'Remove' }));
    expect(screen.queryByRole('group', { name: 'Mission 4' })).toBeNull();
  });

  it('asks for a data policy only when the project handles personal data', async () => {
    localStorage.setItem('zf.key', KEY);
    visitPropose();
    await screen.findByRole('status');
    expect(screen.queryByLabelText('Data policy')).toBeNull();
    await user.click(screen.getByLabelText('This project handles personal data'));
    expect(screen.getByLabelText('Data policy')).toBeRequired();
  });

  it('sends the proposal with the key, trimmed, without empty links, then says what comes next', async () => {
    localStorage.setItem('zf.key', KEY);
    visitPropose();
    await fillProject();
    await fillMission(1, { title: 'Moon phases', brief: 'Merged with tests.' });
    await fillMission(2, { title: 'Harbour map', brief: 'Merged.', role: 'art' });
    await fillMission(3, { title: 'Tide engine', brief: 'Benchmarked.', size: 'M' });
    await user.click(screen.getByRole('button', { name: 'Propose it' }));

    expect(await screen.findByText('Proposed. A curator will publish it; meanwhile it waits on your desk.')).toBeInTheDocument();
    const call = api.last('POST', '/projects');
    expect(call.key).toBe(KEY);
    expect(call.body).toEqual({
      title: 'Tide Tables', pitch: 'Tides for sailors.', description: 'A tide table for every harbour.',
      categoryId: 4, language: 'en', license: 'CC_BY_4', homeUrl: 'https://github.com/zero-frontier/tide-tables',
      handlesPersonalData: false,
      missions: [
        { title: 'Moon phases', brief: 'Merged with tests.', role: 'code', size: 'S' },
        { title: 'Harbour map', brief: 'Merged.', role: 'art', size: 'S' },
        { title: 'Tide engine', brief: 'Benchmarked.', role: 'code', size: 'M' },
      ],
    });
    expect(screen.getByRole('link', { name: 'Go to my desk' })).toHaveAttribute('href', '/me');
  });

  it('when the categories do not load, the form says why it cannot be sent', async () => {
    localStorage.setItem('zf.key', KEY);
    api = fakeApi({
      'GET /categories': () => ({ status: 503, body: { code: 'UNAVAILABLE', message: 'The chart room is closed.' } }),
      'GET /me': DESK,
    });
    vi.stubGlobal('fetch', api.fetch);
    visitPropose();
    expect(await screen.findByRole('alert')).toHaveTextContent('The chart room is closed.');
  });

  it('a proposal the API refuses shows why and keeps the form', async () => {
    localStorage.setItem('zf.key', KEY);
    api = fakeApi({
      'GET /categories': CATEGORIES,
      'GET /me': DESK,
      'POST /projects': () => ({ status: 409, body: { code: 'TITLE_TAKEN', message: 'A project with this title already exists.' } }),
    });
    vi.stubGlobal('fetch', api.fetch);
    visitPropose();
    await fillProject();
    await fillMission(1, { title: 'A', brief: 'a' });
    await fillMission(2, { title: 'B', brief: 'b' });
    await fillMission(3, { title: 'C', brief: 'c' });
    await user.click(screen.getByRole('button', { name: 'Propose it' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('A project with this title already exists.');
    expect(screen.getByLabelText('Project title')).toHaveValue('  Tide Tables ');
  });
});
