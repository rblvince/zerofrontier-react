import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';
import { fakeApi } from './fakeApi.js';

const KEY = 'zf_test_key_mara';
const RECOVERED = 'zf_test_key_recovered';
const PASSWORD = 'keeper-of-the-light';
const desk = (hasPassword) => ({
  volunteer: { id: 2, nickname: 'mara', trustLevel: 1, isCurator: false, approved: 0, hasPassword },
  missions: [], projects: [], reviewQueue: [],
});

let api;
let hasPassword;
const user = userEvent.setup();

const visit = (path) => {
  window.history.pushState({}, '', path);
  return render(<App />);
};

beforeEach(() => {
  localStorage.clear();
  hasPassword = false;
  api = fakeApi({
    'GET /me': ({ key }) => (key === KEY || key === RECOVERED
      ? { status: 200, body: desk(hasPassword) }
      : { status: 403, body: { code: 'INVALID_KEY', message: 'This key is not valid.' } }),
    'POST /me/password': ({ body }) => {
      if (body.password.length < 8) return { status: 400, body: { code: 'INVALID_PASSWORD', message: 'A password is 8 to 72 characters.' } };
      hasPassword = true;
      return { status: 204 };
    },
    'POST /login': ({ body }) => (body.nickname === 'mara' && body.password === PASSWORD
      ? { status: 200, body: { key: RECOVERED } }
      : { status: 401, body: { code: 'INVALID_LOGIN', message: 'This nickname and password do not match.' } }),
  });
  vi.stubGlobal('fetch', api.fetch);
});

afterEach(() => vi.unstubAllGlobals());

describe('a lost key', () => {
  it('nickname and recovery password bring a new key, shown once, then the desk', async () => {
    visit('/me');
    const form = screen.getByRole('form', { name: 'Lost your key?' });
    await user.type(within(form).getByLabelText('Your nickname'), ' mara ');
    await user.type(within(form).getByLabelText('Recovery password'), PASSWORD);
    await user.click(within(form).getByRole('button', { name: 'Get a new key' }));

    expect(api.last('POST', '/login').body).toEqual({ nickname: 'mara', password: PASSWORD });
    const dialog = await screen.findByRole('dialog', { name: 'Your key' });
    expect(dialog).toHaveTextContent(RECOVERED);
    expect(localStorage.getItem('zf.key')).toBe(RECOVERED);
    await user.click(within(dialog).getByRole('button', { name: 'I have saved it' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'mara' })).toBeInTheDocument();
  });

  it('a wrong pair is refused with the API’s words and nothing is kept', async () => {
    visit('/me');
    const form = screen.getByRole('form', { name: 'Lost your key?' });
    await user.type(within(form).getByLabelText('Your nickname'), 'mara');
    await user.type(within(form).getByLabelText('Recovery password'), 'not-the-password');
    await user.click(within(form).getByRole('button', { name: 'Get a new key' }));

    expect(await within(form).findByRole('alert')).toHaveTextContent('This nickname and password do not match.');
    expect(localStorage.getItem('zf.key')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('after too many tries the API asks to wait, and the form says so', async () => {
    api = fakeApi({
      'POST /login': () => ({ status: 429, body: { code: 'TOO_MANY_LOGINS', message: 'Too many tries. Wait a quarter of an hour, then try again.' } }),
    });
    vi.stubGlobal('fetch', api.fetch);
    visit('/me');
    const form = screen.getByRole('form', { name: 'Lost your key?' });
    await user.type(within(form).getByLabelText('Your nickname'), 'mara');
    await user.type(within(form).getByLabelText('Recovery password'), PASSWORD);
    await user.click(within(form).getByRole('button', { name: 'Get a new key' }));
    expect(await within(form).findByRole('alert')).toHaveTextContent('Wait a quarter of an hour');
  });
});

describe('the recovery password on the desk', () => {
  beforeEach(() => localStorage.setItem('zf.key', KEY));

  it('sets a password with the key, says so, and empties the field', async () => {
    visit('/me');
    const section = await screen.findByRole('form', { name: 'Recovery password' });
    expect(section).toHaveTextContent('No password yet');
    const field = within(section).getByLabelText('New password');
    expect(field).toHaveAttribute('type', 'password');
    expect(field).toHaveAttribute('autocomplete', 'new-password');
    await user.type(field, PASSWORD);
    await user.click(within(section).getByRole('button', { name: 'Set password' }));

    expect(api.last('POST', '/me/password')).toMatchObject({ key: KEY, body: { password: PASSWORD } });
    await waitFor(() => expect(within(section).getByRole('status')).toHaveTextContent('Password set.'));
    await waitFor(() => expect(section).toHaveTextContent('A recovery password is set'));
    expect(field).toHaveValue('');
    expect(within(section).getByRole('button', { name: 'Change password' })).toBeInTheDocument();
  });

  it('when a password is already set, the desk offers to change it and warns that rotating removes it', async () => {
    hasPassword = true;
    visit('/me');
    const section = await screen.findByRole('form', { name: 'Recovery password' });
    expect(section).toHaveTextContent('Rotating your key removes it.');
    expect(within(section).getByRole('button', { name: 'Change password' })).toBeInTheDocument();
  });

  it('a password the API refuses shows why', async () => {
    visit('/me');
    const section = await screen.findByRole('form', { name: 'Recovery password' });
    const field = within(section).getByLabelText('New password');
    // The browser would stop it first (minLength); the API's answer is what is tested here.
    field.removeAttribute('minlength');
    await user.type(field, 'short');
    await user.click(within(section).getByRole('button', { name: 'Set password' }));
    expect(await within(section).findByRole('alert')).toHaveTextContent('A password is 8 to 72 characters.');
  });
});
