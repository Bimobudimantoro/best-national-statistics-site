// The shell: hash router, section navigation, the dateline strip, and the readiness flag screenshots wait on.
// Pages are imported only when a visitor opens them, so the first load carries the frame and nothing else.

import { num, esc } from './format.js';

const routes = {
  '/': { view: 'overview', title: 'Indonesia in numbers' },
  '/population': { view: 'population', title: 'Population & households' },
  '/economy': { view: 'economy', title: 'Economy & prices' },
  '/trade': { view: 'trade', title: 'Trade & investment' },
  '/society': { view: 'society', title: 'Society & welfare' },
  '/regions': { view: 'regions', title: 'The 38 provinces' },
  '/explore': { view: 'explore', title: 'Indicator explorer' },
  '/method': { view: 'method', title: 'Sources & method' },
};

const views = {
  overview: () => import('./views/overview.js'),
  population: () => import('./views/population.js'),
  economy: () => import('./views/economy.js'),
  trade: () => import('./views/trade.js'),
  society: () => import('./views/society.js'),
  regions: () => import('./views/regions.js'),
  explore: () => import('./views/explore.js'),
  method: () => import('./views/method.js'),
};

const main = document.getElementById('main');
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
let renderToken = 0;

function currentPath() {
  const hash = location.hash.replace(/^#/, '') || '/';
  return `/${hash.split(/[?#]/)[0].split('/').filter(Boolean)[0] || ''}`;
}

function markNavigation() {
  const path = currentPath();
  nav.querySelectorAll('a').forEach((a) => {
    const target = a.getAttribute('href').replace(/^#/, '');
    if (target === path) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function closeNavigation() {
  nav.removeAttribute('data-open');
  navToggle.setAttribute('aria-expanded', 'false');
}

async function render() {
  const token = ++renderToken;
  window.__shotReady = false;
  const path = currentPath();
  const route = routes[path];
  markNavigation();
  closeNavigation();

  if (!route) {
    main.innerHTML = `<div class="page"><div class="wrap"><p class="eyebrow">404</p><h1 style="font-size:44px">No such page</h1>
<p class="lede">The atlas has eight sections and no page at this address. <a href="#/">Start at the overview</a>.</p></div></div>`;
    document.title = 'Not found · LAJU';
    window.__shotReady = true;
    return;
  }

  try {
    const module = await views[route.view]();
    if (token !== renderToken) return;
    const page = module.view();
    main.innerHTML = page.html;
    page.mount?.(main);
    document.title = `${page.title || route.title} · LAJU`;
  } catch (error) {
    main.innerHTML = `<div class="page"><div class="wrap"><h1 style="font-size:38px">This page did not load</h1>
<p class="lede">The section's script could not be read. <a href="#/">Return to the overview</a>.</p>
<p class="src">${String(error && error.message).replace(/[<>]/g, '')}</p></div></div>`;
    document.title = 'Error · LAJU';
  }
  window.scrollTo(0, 0);
  requestAnimationFrame(() => requestAnimationFrame(() => (window.__shotReady = true)));
}

navToggle.addEventListener('click', () => {
  const open = nav.getAttribute('data-open') !== 'true';
  nav.toggleAttribute('data-open', open);
  navToggle.setAttribute('aria-expanded', String(open));
});

nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeNavigation();
});

window.addEventListener('hashchange', render);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeNavigation();
});

// The dateline: the six figures a visitor checks first, each a link to the section that explains it.
const readings = [
  { id: 'pop', label: 'Population', suffix: 'm', dp: 1, href: '#/population' },
  { id: 'gdpgrow', label: 'GDP growth', suffix: '%', dp: 2, href: '#/economy' },
  { id: 'cpi', label: 'Inflation', suffix: '%', dp: 2, href: '#/economy' },
  { id: 'unemployment', label: 'Unemployment', suffix: '%', dp: 2, href: '#/economy' },
  { id: 'le', label: 'Life expectancy', suffix: ' yrs', dp: 1, href: '#/society' },
  { id: 'poverty', label: 'Poverty', suffix: '%', dp: 2, href: '#/society' },
];

import('../data/series.js').then(({ series }) => {
  const row = document.getElementById('ticker');
  if (!row) return;
  const items = readings
    .map((r) => {
      const flat = series[r.id];
      if (!flat || flat.length < 2) return '';
      const value = flat[flat.length - 1];
      const year = flat[flat.length - 2];
      return `<a href="${r.href}" title="${esc(r.label)}, ${year}"><span>${r.label}</span><b>${num(value, r.dp)}${r.suffix}</b></a>`;
    })
    .join('<span class="dot" aria-hidden="true">●</span>');
  row.innerHTML = `<span class="src ticker__label">DATELINE 2025</span>${items}`;
});

render();
