// Regions: a population treemap that switches measure, a welfare scatter, and every province in one table.

import { provinces, regionOrder } from '../../data/bps.js';
import { treemap, scatter, mountTips, regionColor, PALETTE } from '../charts.js';
import { num, int, esc } from '../format.js';
import { mountSegments, table, mountTables } from '../widgets.js';

const byName = new Map(provinces.map((p) => [p.name, p]));
const totalPop = provinces.reduce((s, p) => s + p.pop, 0);

const metrics = {
  pop: {
    title: 'Provinces by population',
    value: (p) => p.pop / 1000,
    label: (v) => `${num(v, 2)}m`,
    caption: 'thousands of people, 2024',
    unit: 'population',
  },
  grdp: {
    title: 'Provinces by income per head',
    value: (p) => p.grdp,
    label: (v) => `Rp ${num(v, 0)}m`,
    caption: 'million rupiah per person a year, 2024',
    unit: 'GRDP per head',
  },
  poverty: {
    title: 'Provinces by poverty rate',
    value: (p) => p.poverty,
    label: (v) => `${num(v, 1)}%`,
    caption: 'share of people below the provincial poverty line',
    unit: 'poverty',
  },
};

const rank = (key, name) => [...provinces].sort((a, b) => b[key] - a[key]).findIndex((p) => p.name === name) + 1;

function detailMarkup(name) {
  const p = byName.get(name) || byName.get('Jakarta');
  const share = (p.pop / totalPop) * 100;
  return `<div class="plate__head"><h3>${esc(p.name)}</h3><span class="src">${esc(p.region)} · capital ${esc(p.capital)}</span></div>
<div class="plate__body">
  <dl class="facts facts--pair" style="margin:0 0 12px">
    <div class="fact"><dt>Population</dt><dd>${num(p.pop / 1000, 2)}<small>m</small></dd></div>
    <div class="fact"><dt>Share of Indonesia</dt><dd>${num(share, 1)}%</dd></div>
    <div class="fact"><dt>GRDP per head</dt><dd>Rp ${num(p.grdp, 0)}<small>m</small></dd></div>
    <div class="fact"><dt>Poverty</dt><dd>${num(p.poverty, 1)}%</dd></div>
    <div class="fact"><dt>HDI</dt><dd>${num(p.hdi, 1)}</dd></div>
  </dl>
  <table class="data" style="width:100%">
    <caption style="padding:0 0 6px">How it ranks among the 38 provinces</caption>
    <tbody>
      <tr><td>Population</td><td class="num">${rank('pop', p.name)} of 38</td></tr>
      <tr><td>Income per head</td><td class="num">${rank('grdp', p.name)} of 38</td></tr>
      <tr><td>Poverty rate (worst first)</td><td class="num">${rank('poverty', p.name)} of 38</td></tr>
      <tr><td>Human development</td><td class="num">${rank('hdi', p.name)} of 38</td></tr>
    </tbody>
  </table>
  <p class="src" style="margin-top:8px">BPS provincial estimates, 2024. GRDP at current prices, divided by mid-year population.</p>
</div>`;
}

export function view() {
  const jakarta = byName.get('Jakarta');
  const ntt = byName.get('East Nusa Tenggara');
  const javaShare = provinces.filter((p) => p.region === 'Java').reduce((s, p) => s + p.pop, 0) / totalPop * 100;
  const highestPoverty = [...provinces].sort((a, b) => b.poverty - a.poverty)[0];
  const lowestPoverty = [...provinces].sort((a, b) => a.poverty - b.poverty)[0];

  const rows = provinces.map((p) => ({ ...p, share: (p.pop / totalPop) * 100 }));
  const columns = [
    { key: 'name', label: 'Province' },
    { key: 'region', label: 'Island group' },
    { key: 'pop', label: 'Population (000)', num: true, fmt: (v) => int(v) },
    { key: 'share', label: 'Share', num: true, fmt: (v) => `${num(v, 1)}%` },
    { key: 'grdp', label: 'GRDP/head (Rp m)', num: true, fmt: (v) => num(v, 0) },
    { key: 'poverty', label: 'Poverty', num: true, fmt: (v) => `${num(v, 1)}%` },
    { key: 'hdi', label: 'HDI', num: true, fmt: (v) => num(v, 1) },
  ];

  return {
    title: 'The 38 provinces',
    html: `<div class="page"><div class="wrap">
  <p class="eyebrow">Section 05 <span>· Regions</span></p>
  <h1 style="font-size:clamp(34px,4.6vw,54px);line-height:1.02;max-width:22ch">One archipelago, thirty-eight accounts</h1>
  <p class="lede" style="margin-top:14px">Indonesia is 38 provinces with a single currency and no single economy. Income per head in Jakarta is ${num(jakarta.grdp / ntt.grdp, 1)} times that of East Nusa Tenggara; poverty runs from ${num(lowestPoverty.poverty, 1)}% in ${esc(lowestPoverty.name)} to ${num(highestPoverty.poverty, 1)}% in ${esc(highestPoverty.name)}.</p>

  <dl class="facts">
    <div class="fact"><dt>Provinces</dt><dd>38</dd></div>
    <div class="fact"><dt>On Java</dt><dd>${num(javaShare, 0)}%<small> of people</small></dd></div>
    <div class="fact"><dt>Richest per head</dt><dd>Rp ${num(jakarta.grdp, 0)}<small>m</small></dd></div>
    <div class="fact"><dt>Poorest per head</dt><dd>Rp ${num(ntt.grdp, 0)}<small>m</small></dd></div>
    <div class="fact"><dt>Poorest by rate</dt><dd>${num(highestPoverty.poverty, 0)}%<small> ${esc(highestPoverty.name)}</small></dd></div>
  </dl>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">01</span> &nbsp;Where the people are</h2>
      <div class="controls"><div class="seg" data-seg="regmetric" role="group" aria-label="Treemap measure">
        <button type="button" data-value="pop" aria-pressed="true">Population</button>
        <button type="button" data-value="grdp" aria-pressed="false">Income per head</button>
        <button type="button" data-value="poverty" aria-pressed="false">Poverty</button>
      </div></div>
    </div>
    <div class="grid grid--1-2">
      <div class="plate" id="province-detail">${detailMarkup('Jakarta')}</div>
      <div class="plate">
        <div class="plate__head"><h3 id="map-title">Provinces by population</h3><span class="src" id="map-caption">thousands of people, 2024</span></div>
        <div class="plate__body">
          <div id="map"></div>
          <ul class="legend" style="margin-top:10px">
            ${regionOrder.map((r) => `<li><span class="swatch" style="background:${regionColor[r]}"></span>${esc(r)}</li>`).join('')}
          </ul>
          <p class="src" style="margin-top:8px">Each rectangle is one province; its area is the measure chosen above, its colour the island group. Select a province to read its account.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">02</span> &nbsp;Poverty against human development</h2>
      <p>Each dot is a province. The diagonal is not fate — Bali and Yogyakarta sit below it on poverty but high on the index; the Papua provinces sit high on poverty and low on it.</p>
    </div>
    <div class="plate">
      <div class="plate__head"><h3>Poverty rate and HDI, 2024</h3><span class="src">38 provinces</span></div>
      <div class="plate__body">
        <div id="scatter"></div>
        <ul class="legend" style="margin-top:8px">
          ${regionOrder.map((r) => `<li><span class="swatch" style="background:${regionColor[r]}"></span>${esc(r)}</li>`).join('')}
        </ul>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">03</span> &nbsp;The table</h2>
      <p>Sort any column; filter by island group. Population in thousands, income per head in million rupiah a year.</p>
    </div>
    <ul class="chips" data-seg="regfilter">
      <li><button type="button" data-value="all" aria-pressed="true">All 38</button></li>
      ${regionOrder.map((r) => `<li><button type="button" data-value="${esc(r)}" aria-pressed="false">${esc(r)}</button></li>`).join('')}
    </ul>
    <div id="prov-table"></div>
    <p class="src" style="margin-top:8px">BPS, provincial accounts and welfare statistics, 2024. The 38 provinces include the four created in Papua in 2022–23; their series are short and their figures less settled.</p>
  </section>
</div></div>`,
    mount(root) {
      let selected = 'Jakarta';
      let metric = 'pop';
      let filter = 'all';

      const drawMap = () => {
        const config = metrics[metric];
        const host = root.querySelector('#map');
        if (!host) return;
        host.innerHTML = treemap({
          rows: provinces.map((p) => ({
            name: p.name,
            value: config.value(p),
            color: regionColor[p.region],
            label: config.label(config.value(p)),
          })),
          height: 410,
          labelHost: config.title,
        });
        host.querySelectorAll('[data-province]').forEach((cell) => {
          cell.setAttribute('aria-pressed', String(cell.getAttribute('data-province') === selected));
          cell.addEventListener('click', () => select(cell.getAttribute('data-province')));
          cell.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              select(cell.getAttribute('data-province'));
            }
          });
        });
        mountTips(host);
        const title = root.querySelector('#map-title');
        const caption = root.querySelector('#map-caption');
        if (title) title.textContent = config.title;
        if (caption) caption.textContent = config.caption;
      };

      const select = (name) => {
        selected = name;
        const detail = root.querySelector('#province-detail');
        if (detail) detail.innerHTML = detailMarkup(name);
        root.querySelectorAll('#map [data-province]').forEach((cell) => {
          cell.setAttribute('aria-pressed', String(cell.getAttribute('data-province') === name));
        });
        root.querySelectorAll('#prov-table tbody tr').forEach((tr) => {
          tr.setAttribute('aria-selected', String(tr.getAttribute('data-province') === name));
        });
      };

      const bindRows = (host) => {
        host.querySelectorAll('tbody tr').forEach((tr) => {
          tr.setAttribute('aria-selected', String(tr.getAttribute('data-province') === selected));
          const open = () => select(tr.getAttribute('data-province'));
          tr.addEventListener('click', open);
          tr.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') open();
          });
        });
      };

      const drawTable = () => {
        const host = root.querySelector('#prov-table');
        if (!host) return;
        const shown = filter === 'all' ? rows : rows.filter((r) => r.region === filter);
        const config = {
          id: 'regions',
          caption: `${shown.length} provinces · 2024. Select a row to open its account above.`,
          columns,
          rows: shown,
          sort: { key: 'pop', dir: 'desc' },
          rowAttrs: (row) => `data-province="${esc(row.name)}" tabindex="0"`,
        };
        host.innerHTML = table(config);
        mountTables(host, { regions: { ...config, onRender: bindRows } });
        bindRows(host);
      };

      drawMap();
      drawTable();

      const scatterHost = root.querySelector('#scatter');
      if (scatterHost) {
        scatterHost.innerHTML = scatter({
          rows: provinces.map((p) => ({ name: p.name, x: p.poverty, y: p.hdi, region: p.region })),
          height: 360,
          xLabel: 'poverty, %',
          yLabel: 'HDI',
          fmtX: (v) => `${num(v, 0)}%`,
          fmtY: (v) => num(v, 0),
          colorFor: (row) => regionColor[row.region],
          labelHost: 'Poverty and human development by province',
        });
        mountTips(scatterHost);
      }

      mountSegments(root, (name, value) => {
        if (name === 'regmetric') {
          metric = value;
          drawMap();
        }
        if (name === 'regfilter') {
          filter = value;
          drawTable();
        }
      });
      mountTips(root);
    },
  };
}
