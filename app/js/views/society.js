// Society: welfare, schooling, health and the digital divide, as eight small charts and one sortable table.

import { series, indicators } from '../../data/series.js';
import { national } from '../../data/bps.js';
import { lineChart, mountTips, points, PALETTE } from '../charts.js';
import { num, latest, esc } from '../format.js';
import { mountSegments, table, mountTables } from '../widgets.js';

const S = series;

const tiles = [
  { id: 'le', group: 'health', color: PALETTE.teal, note: 'Years a newborn would live at current death rates.' },
  { id: 'u5mr', group: 'health', color: PALETTE.brick, note: 'Deaths before the fifth birthday, per 1,000 births.' },
  { id: 'stunting', group: 'health', color: PALETTE.gold, note: 'Children under five whose height is far below their age.' },
  { id: 'literacy', group: 'education', color: PALETTE.blue, note: 'Adults 15+ who can read and write; self-reported.' },
  { id: 'secondary', group: 'education', color: PALETTE.tealSoft, note: 'Secondary enrolment, gross: pupils of any age over the age group.' },
  { id: 'internet', group: 'digital', color: PALETTE.blue, note: 'Share of people who used the internet in the last three months.' },
  { id: 'poverty', group: 'households', color: PALETTE.brickSoft, note: 'Share of people below the national poverty line.' },
  { id: 'gini', group: 'households', color: PALETTE.gold, note: 'Income inequality from 0 (equal) to 100 (one person takes all).' },
];

const metaFor = (id) => indicators.find((i) => i.id === id);

function tileMarkup(tile) {
  const meta = metaFor(tile.id);
  const value = latest(S[tile.id]);
  return `<div class="card" data-group="${tile.group}" id="tile-${tile.id}">
  <p class="kicker">${esc(tile.group)} · ${value.year}</p>
  <p class="big">${num(value.value, meta.dp)}<small> ${esc(meta.unit)}</small></p>
  <h3 style="font-size:14.5px">${esc(meta.name)}</h3>
  <div id="tile-chart-${tile.id}" style="margin-top:8px"></div>
  <p class="note" style="margin:6px 0 0;font-size:12px">${tile.note}</p>
</div>`;
}

function societyRows() {
  const ids = ['le', 'u5mr', 'stunting', 'literacy', 'secondary', 'tertiary', 'internet', 'mobile', 'poverty', 'gini', 'healthspend', 'eduspend'];
  return ids.map((id) => {
    const meta = metaFor(id);
    const value = latest(S[id]);
    return { id, name: meta.name, value: value.value, year: value.year, unit: meta.unit, dp: meta.dp, source: meta.source, note: meta.note };
  });
}

export function view() {
  const hdi = national.hdi;
  const poverty = latest(S.poverty);
  const le = latest(S.le);
  const stunting = latest(S.stunting);
  const internet = latest(S.internet);
  const rows = societyRows();
  const columns = [
    { key: 'name', label: 'Indicator' },
    { key: 'value', label: 'Latest', num: true, fmt: (v, row) => num(v, row.dp) },
    { key: 'unit', label: 'Unit' },
    { key: 'year', label: 'Year', num: true },
    { key: 'source', label: 'Source' },
  ];

  return {
    title: 'Society & welfare',
    html: `<div class="page"><div class="wrap">
  <p class="eyebrow">Section 04 <span>· Society</span></p>
  <h1 style="font-size:clamp(34px,4.6vw,54px);line-height:1.02;max-width:20ch">Longer lives, unfinished gains</h1>
  <p class="lede" style="margin-top:14px">Indonesians born today can expect to live eight years longer than those born in 1990, and ${num(latest(S.secondary).value, 0)}% of school-age children are enrolled in secondary school. One in five children under five is still stunted — the clearest measure of what growth has not delivered.</p>

  <dl class="facts">
    <div class="fact"><dt>Human development index</dt><dd>${num(hdi.value, 1)}</dd></div>
    <div class="fact"><dt>Poverty, ${poverty.year}</dt><dd>${num(poverty.value, 1)}%<small> of people</small></dd></div>
    <div class="fact"><dt>Life expectancy</dt><dd>${num(le.value, 1)}<small> years</small></dd></div>
    <div class="fact"><dt>Stunting</dt><dd>${num(stunting.value, 0)}%<small> under 5</small></dd></div>
    <div class="fact"><dt>Internet users</dt><dd>${num(internet.value, 0)}%</dd></div>
  </dl>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">01</span> &nbsp;Eight measures, one direction</h2>
      <div class="controls">
        <ul class="chips" style="margin:0" data-seg="socgroup">
          <li><button type="button" data-value="all" aria-pressed="true">All</button></li>
          <li><button type="button" data-value="health" aria-pressed="false">Health</button></li>
          <li><button type="button" data-value="education" aria-pressed="false">Education</button></li>
          <li><button type="button" data-value="digital" aria-pressed="false">Digital</button></li>
          <li><button type="button" data-value="households" aria-pressed="false">Households</button></li>
        </ul>
      </div>
    </div>
    <div class="grid grid--4" id="tile-grid">
      ${tiles.map(tileMarkup).join('')}
    </div>
    <p class="src" style="margin-top:10px">Sources: World Bank WDI for all eight series; BPS for the human development index and the stunting survey. Years differ by series and are printed on each card.</p>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">02</span> &nbsp;The poverty line, and the people just above it</h2>
      <p>The national poverty rate halved between 1998 and 2019. The pandemic pushed it back above 10%; it has fallen since, but slowly.</p>
    </div>
    <div class="grid grid--2">
      <div class="plate">
        <div class="plate__head"><h3>Poverty headcount</h3><span class="src">% of population, national line</span></div>
        <div class="plate__body">
          <div id="poverty-chart"></div>
          <p class="src" style="margin-top:6px">The national line is about Rp 550,000 a month per person at 2024 prices — roughly $2.15 a day at purchasing power parity. The World Bank's $2.15 line gives a similar headcount.</p>
        </div>
      </div>
      <div>
        <p class="lede" style="font-size:15px">A poverty rate of ${num(poverty.value, 1)}% still leaves about 24 million people below the line, and twice as many within 1.5 times the line — the group that a single hospital bill or harvest failure can push under.</p>
        <p class="note">The rate is measured twice a year, in March and September, in the national socio-economic survey (Susenas). It is a consumption measure, not an income one.</p>
        <div class="panel">
          <h3>Inequality, in one number</h3>
          <p style="margin-bottom:0">The Gini index was ${num(latest(S.gini).value, 1)} in ${latest(S.gini).year} — high for the region but down from 0.41 in 2011. Spending by the richest 10% is about four times that of the poorest 40%.</p>
        </div>
        <dl class="facts" style="margin-top:14px">
          <div class="fact"><dt>Mean schooling</dt><dd>${num(national.schooling.value, 1)}<small> years</small></dd></div>
          <div class="fact"><dt>Health spending</dt><dd>${num(latest(S.healthspend).value, 1)}%<small> of GDP</small></dd></div>
        </dl>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">03</span> &nbsp;The welfare record</h2>
      <p>Every social series used on this page, with its year, unit and publisher. Sort to compare.</p>
    </div>
    ${table({ id: 'soc-table', caption: 'Social indicators · latest published value', columns, rows, sort: { key: 'value', dir: 'desc' } })}
    <p class="src" style="margin-top:8px">Definitions follow the source. Literacy and enrolment are self-reported or administrative and run higher than test-based measures.</p>
  </section>
</div></div>`,
    mount(root) {
      for (const tile of tiles) {
        const host = root.querySelector(`#tile-chart-${tile.id}`);
        const meta = metaFor(tile.id);
        if (!host) continue;
        host.innerHTML = lineChart({
          series: [{ label: meta.name, color: tile.color, rows: points(S[tile.id]) }],
          height: 108,
          area: true,
          hideAxis: true,
          labelHost: meta.name,
        });
        mountTips(host);
      }

      const povertyHost = root.querySelector('#poverty-chart');
      if (povertyHost) {
        povertyHost.innerHTML = lineChart({
          series: [{ label: 'Poverty', color: PALETTE.brick, rows: points(S.poverty) }],
          height: 290,
          area: true,
          fmtValue: (v) => `${num(v, 1)}%`,
          fmtTick: (v) => `${num(v, 0)}%`,
          marks: [{ x: 1998, label: '1998' }, { x: 2020, label: '2020' }],
          labelHost: 'Poverty headcount',
        });
        mountTips(povertyHost);
      }

      mountSegments(root, (name, value) => {
        if (name !== 'socgroup') return;
        root.querySelectorAll('#tile-grid [data-group]').forEach((card) => {
          card.hidden = value !== 'all' && card.getAttribute('data-group') !== value;
        });
      });

      mountTables(root, {
        'soc-table': {
          columns,
          rows,
          caption: 'Social indicators · latest published value',
          sort: { key: 'value', dir: 'desc' },
        },
      });
      mountTips(root);
    },
  };
}
