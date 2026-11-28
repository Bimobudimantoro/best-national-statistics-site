// Explorer: every series in one searchable, sortable table, with a chart for whichever row a visitor picks
// and a CSV of the rows on screen.

import { series, indicators } from '../../data/series.js';
import { lineChart, sparkline, mountTips, points, PALETTE } from '../charts.js';
import { num, latest, esc } from '../format.js';
import { table, mountTables, mountCsv } from '../widgets.js';

const S = series;

const themes = [
  { id: 'all', label: 'All series' },
  { id: 'population', label: 'Population' },
  { id: 'economy', label: 'Economy' },
  { id: 'trade', label: 'Trade' },
  { id: 'society', label: 'Society' },
  { id: 'environment', label: 'Environment' },
  { id: 'government', label: 'Government' },
];

const colors = {
  population: PALETTE.teal,
  economy: PALETTE.brick,
  trade: PALETTE.gold,
  society: PALETTE.blue,
  environment: PALETTE.tealSoft,
  government: PALETTE.faint,
};

const catalogue = indicators.map((meta) => {
  const last = latest(S[meta.id]);
  return {
    id: meta.id,
    name: meta.name,
    theme: meta.theme,
    unit: meta.unit,
    source: meta.source,
    note: meta.note,
    dp: meta.dp,
    value: last.value,
    year: last.year,
    flat: S[meta.id],
  };
});

const columns = [
  { key: 'name', label: 'Indicator' },
  { key: 'theme', label: 'Theme' },
  { key: 'value', label: 'Latest', num: true, fmt: (v, row) => num(v, row.dp) },
  { key: 'unit', label: 'Unit' },
  { key: 'year', label: 'Year', num: true },
  { key: 'trend', label: 'Trend', fmt: (v, row) => sparkline(row.flat, { width: 92, height: 22, color: colors[row.theme] }) },
  { key: 'source', label: 'Source' },
];

function detailMarkup(row) {
  if (!row) return '';
  return `<div class="plate__head"><h3>${esc(row.name)}</h3><span class="src">${esc(row.source)} · ${row.year}</span></div>
<div class="plate__body">
  <div class="grid grid--1-2" style="align-items:start">
    <div>
      <p class="big" style="margin-top:0">${num(row.value, row.dp)}<small> ${esc(row.unit)}</small></p>
      <p class="note" style="margin-bottom:8px">${esc(row.note)}</p>
      <p class="src">Series ${esc(row.id)} · ${row.flat.length / 2} annual observations, ${row.flat[0]}–${row.flat[row.flat.length - 2]}.</p>
    </div>
    <div id="explore-chart"></div>
  </div>
</div>`;
}

export function view() {
  return {
    title: 'Indicator explorer',
    html: `<div class="page"><div class="wrap">
  <p class="eyebrow">Section 06 <span>· Explorer</span></p>
  <h1 style="font-size:clamp(34px,4.6vw,54px);line-height:1.02;max-width:18ch">Every series, in one place</h1>
  <p class="lede" style="margin-top:14px">${catalogue.length} national series, each with its latest value, the year it refers to and the body that published it. Search by name, filter by theme, sort by any column, open a row for its full history, or take the lot as a CSV.</p>

  <section class="section" style="margin-top:26px">
    <div class="search">
      <input id="explore-search" type="search" placeholder="Search indicators — poverty, nickel, fertility…" aria-label="Search indicators">
      <button class="btn" id="csv-button" type="button">Download CSV</button>
      <span class="count" id="explore-count" aria-live="polite">${catalogue.length} series</span>
    </div>
    <ul class="chips" data-seg="explore-theme">
      ${themes.map((t) => `<li><button type="button" data-value="${t.id}" aria-pressed="${t.id === 'all'}">${esc(t.label)}</button></li>`).join('')}
    </ul>
    <div id="explore-table"></div>
    <p class="src" style="margin-top:8px">Source: World Bank World Development Indicators for Indonesia, retrieved 28 November 2026. National figures published only by BPS — the provinces, the age structure, the sector split — are on the sections that use them and on <a href="#/method">Sources &amp; method</a>.</p>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">02</span> &nbsp;The series behind the row</h2>
      <p>Pick any indicator in the table above; its full history appears here.</p>
    </div>
    <div class="plate" id="explore-detail"></div>
  </section>
</div></div>`,
    mount(root) {
      let theme = 'all';
      let query = '';
      let current = catalogue[0];

      const filtered = () => {
        const q = query.trim().toLowerCase();
        return catalogue.filter((row) => {
          if (theme !== 'all' && row.theme !== theme) return false;
          if (!q) return true;
          return `${row.name} ${row.unit} ${row.note} ${row.theme}`.toLowerCase().includes(q);
        });
      };

      const drawDetail = (row) => {
        current = row;
        const host = root.querySelector('#explore-detail');
        if (!host || !row) return;
        host.innerHTML = detailMarkup(row);
        const chart = host.querySelector('#explore-chart');
        chart.innerHTML = lineChart({
          series: [{ label: row.name, color: colors[row.theme] || PALETTE.teal, rows: points(row.flat) }],
          height: 260,
          area: true,
          fmtValue: (v) => num(v, row.dp),
          fmtTick: (v) => num(v, row.dp > 1 ? 0 : 1),
          labelHost: row.name,
        });
        mountTips(chart);
      };

      const drawTable = () => {
        const host = root.querySelector('#explore-table');
        const shown = filtered();
        const count = root.querySelector('#explore-count');
        if (count) count.textContent = `${shown.length} of ${catalogue.length} series`;
        if (!host) return;
        const config = {
          id: 'explore',
          caption: `${shown.length} series · latest value, year and publisher`,
          columns,
          rows: shown,
          sort: { key: 'name', dir: 'asc' },
          rowAttrs: (row) => `data-indicator="${esc(row.id)}" tabindex="0"`,
        };
        host.innerHTML = shown.length
          ? table(config)
          : '<p class="note" style="padding:16px 0">No series matches that search. <button class="btn" type="button" id="explore-clear">Clear the search</button></p>';
        if (shown.length) mountTables(host, { explore: config });
        const clear = root.querySelector('#explore-clear');
        if (clear) clear.addEventListener('click', () => {
          query = '';
          const input = root.querySelector('#explore-search');
          if (input) input.value = '';
          drawTable();
        });
      };

      drawTable();
      drawDetail(current);

      root.querySelector('#explore-table').addEventListener('click', (event) => {
        const tr = event.target.closest('tr[data-indicator]');
        if (!tr) return;
        const row = catalogue.find((r) => r.id === tr.getAttribute('data-indicator'));
        if (row) drawDetail(row);
      });
      root.querySelector('#explore-table').addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        const tr = event.target.closest('tr[data-indicator]');
        if (!tr) return;
        const row = catalogue.find((r) => r.id === tr.getAttribute('data-indicator'));
        if (row) drawDetail(row);
      });

      const search = root.querySelector('#explore-search');
      if (search) {
        search.addEventListener('input', () => {
          query = search.value;
          drawTable();
        });
      }

      root.querySelectorAll('[data-seg="explore-theme"] button').forEach((button) => {
        button.addEventListener('click', () => {
          root.querySelectorAll('[data-seg="explore-theme"] button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
          theme = button.getAttribute('data-value');
          drawTable();
        });
      });

      mountCsv(root.querySelector('#csv-button'), {
        filename: 'laju-indicators.csv',
        columns: [
          { key: 'name', label: 'Indicator' },
          { key: 'id', label: 'Series' },
          { key: 'theme', label: 'Theme' },
          { key: 'value', label: 'Latest value' },
          { key: 'unit', label: 'Unit' },
          { key: 'year', label: 'Year' },
          { key: 'source', label: 'Source' },
          { key: 'note', label: 'Definition' },
        ],
        rows: () => filtered(),
      });
      mountTips(root);
    },
  };
}
