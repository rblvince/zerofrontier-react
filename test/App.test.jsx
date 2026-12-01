import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import App from '../src/App.jsx';

// The layout must stand before any data arrives: the API never answers here.
beforeEach(() => vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {}))));
afterEach(() => vi.unstubAllGlobals());

function visit(path) {
  window.history.pushState({}, '', path);
  return render(<App />);
}

const PAGES = [
  ['/missions', 'Missions'],
  ['/projects', 'Projects'],
  ['/projects/1', 'Project'],
  ['/propose', 'Propose a project'],
  ['/me', 'My desk'],
  ['/curator', 'Curator'],
];

describe('routes', () => {
  it('the home shows the motto', () => {
    visit('/');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('The map ends here. Keep walking.');
  });

  it('the home draws the atoll with its depth lines orbiting the island', () => {
    const { container } = visit('/');
    const chart = screen.getByRole('img', { name: 'The atoll: a ring-shaped island forming a zero, circled by its depth lines, with one red landing mark' });
    expect(chart.querySelectorAll('.atoll-orbit')).toHaveLength(3);
    expect(chart.querySelector('.atoll-island')).not.toBeNull();
    expect(container.querySelector('.atoll-chart .atoll-landing')).not.toBeNull();
  });

  it('every page carries the depth lines faintly behind the sheet, hidden from screen readers', () => {
    const { container } = visit('/missions');
    const backdrop = container.querySelector('.chart-backdrop');
    expect(backdrop).toHaveAttribute('aria-hidden', 'true');
    expect(backdrop.querySelectorAll('.atoll-orbit').length).toBeGreaterThan(0);
  });

  it.each(PAGES)('%s has its own page inside the layout', (path, title) => {
    visit(path);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(title);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('an unknown path gets the 404, with the layout and a way home', () => {
    visit('/nowhere');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Limit of survey');
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the chart' })).toHaveAttribute('href', '/');
  });
});

describe('header', () => {
  it('builds the menu from the list and marks the current page', () => {
    visit('/projects');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    const links = within(within(nav).getByRole('list')).getAllByRole('link').map((a) => a.textContent);
    expect(links).toEqual(['Missions', 'Projects', 'Propose', 'My desk']);
    expect(within(nav).getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Missions' })).not.toHaveAttribute('aria-current');
  });

  it('the brand leads home', () => {
    visit('/missions');
    expect(screen.getByRole('link', { name: 'Zero Frontier, home' })).toHaveAttribute('href', '/');
  });
});
