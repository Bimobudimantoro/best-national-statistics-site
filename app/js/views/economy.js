// Economy: output, prices, jobs and the sector split, with the two recessions marked where they happened.

import { series } from '../../data/series.js';
import { sectors, fiscal } from '../../data/bps.js';
import { lineChart, barChart, shareBar, mountTips, points, PALETTE } from '../charts.js';
import { num, latest, since, esc } from '../format.js';
import { mountSegments, table, mountTables } from '../widgets.js';

const S = series;

const switcher = {
  prices: {
    title: 'Inflation, % a year',
    head: 'Prices',
    series: [{ label: 'Inflation', color: PALETTE.brick, rows: points(since(S.cpi, 1990)) }],
    fmt: (v) => `${num(v, 1)}%`,
    tick: (v) => `${num(v, 0)}%`,
    note: 'Annual average consumer-price inflation. The 1998 spike (58%) followed the rupiah’s collapse; the 2022–23 rise tracked global food and energy prices.',
  },
  jobs: {
    title: 'Unemployment, % of the labour force',
    head: 'Jobs',
    series: [{ label: 'Unemployment', color: PALETTE.blue, rows: points(since(S.unemployment, 1990)) }],
    fmt: (v) => `${num(v, 1)}%`,
    tick: (v) => `${num(v, 0)}%`,
    note: 'The ILO modelled series is lower than the statistical office’s own survey, which reported 4.91% in November 2024 on a stricter definition of active job search.',
  },
  capita: {
    title: 'GDP per capita, current US$',
    head: 'Income per head',
    series: [{ label: 'GDP per capita', color: PALETTE.teal, rows: points(S.gdppc) }],
    fmt: (v) => `$${num(v, 0)}`,
    tick: (v) => `$${num(v / 1000, 0)}k`,
    note: 'Converted at market exchange rates, so the 1998 and 2020 dips partly measure the rupiah rather than output. In purchasing-power terms the level is about $17,700.',
  },
};

function yearTable() {
  const byYear = (flat) => {
    const map = new Map();
    for (let i = 0; i < flat.length - 1; i += 2) map.set(flat[i], flat[i + 1]);
    return map;
  };
  const gdp = byYear(S.gdp);
  const growth = byYear(S.gdpgrow);
  const capita = byYear(S.gdppc);
  const cpi = byYear(S.cpi);
  const rows = [];
  for (let y = 2025; y >= 2015; y -= 1) {
    rows.push({
      year: y,
      gdp: gdp.get(y) ?? null,
      growth: growth.get(y) ?? null,
      capita: capita.get(y) ?? null,
      cpi: cpi.get(y) ?? null,
    });
  }
  return rows;
}

export function view() {
  const gdp = latest(S.gdp);
  const growth = latest(S.gdpgrow);
  const capita = latest(S.gdppc);
  const inflation = latest(S.cpi);
  const unemployment = latest(S.unemployment);
  const debt = latest(fiscal.debt);
  const rows = yearTable();

  const columns = [
    { key: 'year', label: 'Year' },
    { key: 'gdp', label: 'GDP, US$ bn', num: true, fmt: (v) => (v === null ? '—' : num(v, 1)) },
    { key: 'growth', label: 'Growth, %', num: true, fmt: (v) => (v === null ? '—' : num(v, 2)) },
    { key: 'capita', label: 'Per head, US$', num: true, fmt: (v) => (v === null ? '—' : num(v, 0)) },
    { key: 'cpi', label: 'Inflation, %', num: true, fmt: (v) => (v === null ? '—' : num(v, 1)) },
  ];

  return {
    title: 'Economy & prices',
    html: `<div class="page"><div class="wrap">
  <p class="eyebrow">Section 02 <span>· Economy</span></p>
  <h1 style="font-size:clamp(34px,4.6vw,54px);line-height:1.02;max-width:20ch">Growth that held, prices that did not</h1>
  <p class="lede" style="margin-top:14px">Indonesia has grown at about 5% a year for two decades — steady enough that the country is now the world’s 16th largest economy. The story of the last thirty years is not the average but the two years that broke it: 1998 and 2020.</p>

  <dl class="facts">
    <div class="fact"><dt>GDP, ${gdp.year}</dt><dd>$${num(gdp.value / 1000, 2)}<small>tr</small></dd></div>
    <div class="fact"><dt>Growth</dt><dd>${num(growth.value, 2)}%<small> a year</small></dd></div>
    <div class="fact"><dt>Per head</dt><dd>$${num(capita.value, 0)}</dd></div>
    <div class="fact"><dt>Inflation</dt><dd>${num(inflation.value, 2)}%</dd></div>
    <div class="fact"><dt>Unemployment</dt><dd>${num(unemployment.value, 2)}%</dd></div>
  </dl>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">01</span> &nbsp;Sixty-five years of output</h2>
      <p>GDP at current prices, US$. The two steep falls are the Asian financial crisis and the pandemic, not statistical breaks.</p>
    </div>
    <div class="grid grid--2">
      <div class="plate">
        <div class="plate__head"><h3>Gross domestic product</h3><span class="src">US$ trillion, current</span></div>
        <div class="plate__body"><div id="gdp-chart"></div></div>
      </div>
      <div class="plate">
        <div class="plate__head"><h3>Annual growth</h3><span class="src">% change, constant prices</span></div>
        <div class="plate__body"><div id="growth-chart"></div></div>
      </div>
    </div>
    <p class="src" style="margin-top:8px">Source: World Bank WDI, NY.GDP.MKTP.CD and NY.GDP.MKTP.KD.ZG. Growth is measured on 2015 constant prices, so it is not affected by exchange-rate swings.</p>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">02</span> &nbsp;Prices and jobs</h2>
      <div class="controls"><div class="seg" data-seg="ecometric" role="group" aria-label="Economic measure">
        <button type="button" data-value="prices" aria-pressed="true">Inflation</button>
        <button type="button" data-value="jobs" aria-pressed="false">Unemployment</button>
        <button type="button" data-value="capita" aria-pressed="false">Income per head</button>
      </div></div>
    </div>
    <div class="grid grid--1-2">
      <div>
        <h3 id="eco-title" style="font-size:19px">Inflation, % a year</h3>
        <p class="note" id="eco-note" style="margin-top:6px">Annual average consumer-price inflation. The 1998 spike (58%) followed the rupiah’s collapse; the 2022–23 rise tracked global food and energy prices.</p>
        <div class="panel" style="margin-top:16px">
          <h3>The inflation target</h3>
          <p>Bank Indonesia and the government set an annual inflation target — 2.5% ± 1 point for 2025–26. At ${num(inflation.value, 2)}% in ${inflation.year}, prices are rising inside the band, but food prices have repeatedly run above headline inflation.</p>
          <p style="margin-bottom:0">Core inflation, which strips out volatile food and administered prices, has stayed near 2% since 2023.</p>
        </div>
        <p class="src">Source: World Bank WDI, FP.CPI.TOTL.ZG and SL.UEM.TOTL.ZS.</p>
      </div>
      <div class="plate">
        <div class="plate__head"><h3 id="eco-head">Prices</h3><span class="src">1990–2025</span></div>
        <div class="plate__body"><div id="eco-chart"></div></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">03</span> &nbsp;What the economy is made of</h2>
      <p>Manufacturing is still the largest single sector at ${sectors[0].share}% of GDP, but its share has fallen from 29% in 2002 as mining and services grew faster.</p>
    </div>
    <div class="plate">
      <div class="plate__head"><h3>GDP by sector, 2024</h3><span class="src">BPS · current prices</span></div>
      <div class="plate__body">
        <div id="sector-bar"></div>
        <div class="grid grid--3" style="margin-top:14px;gap:6px 22px">
          ${sectors
            .map(
              (s) => `<div style="display:flex;align-items:baseline;gap:8px;font-size:12.5px"><span class="swatch" style="background:${s.color};flex:0 0 auto"></span><span style="flex:1">${esc(s.name)}</span><span class="src">${s.share}%</span></div>`,
            )
            .join('')}
        </div>
      </div>
    </div>
    <div class="grid grid--3" style="margin-top:16px">
      <div class="panel"><h3>Manufacturing</h3><p style="margin-bottom:0">Factory output was ${num(latest(S.manuf).value, 1)}% of GDP in ${latest(S.manuf).year}, down from a peak near 29% in 2002. Employment in manufacturing has held up even as its share of output fell.</p></div>
      <div class="panel"><h3>Public finances</h3><p style="margin-bottom:0">Central government debt was ${num(debt.value, 1)}% of GDP in ${debt.year}, against a legal ceiling of 60%. The budget deficit must stay under 3% of GDP by law; it was 2.3% in 2024.</p></div>
      <div class="panel"><h3>The informal economy</h3><p style="margin-bottom:0">About 57% of workers are informal — own-account, family or casual — so GDP and the payroll survey describe different economies. The statistical office counts both in its employment releases.</p></div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">04</span> &nbsp;The last ten years in one table</h2>
      <p>Sort any column. Figures are the source’s latest vintage, so the newest year can still be revised.</p>
    </div>
    ${table({
      id: 'eco-years',
      caption: 'National accounts and prices, 2015–2025',
      columns,
      rows,
      sort: { key: 'year', dir: 'desc' },
    })}
    <p class="src" style="margin-top:8px">Source: World Bank WDI. GDP is at current prices converted at market exchange rates; growth is at constant 2015 prices.</p>
  </section>
</div></div>`,
    mount(root) {
      const gdpHost = root.querySelector('#gdp-chart');
      if (gdpHost) {
        gdpHost.innerHTML = lineChart({
          series: [{ label: 'GDP', color: PALETTE.teal, rows: points(S.gdp).map((p) => ({ x: p.x, y: p.y / 1000 })) }],
          height: 300,
          area: true,
          fmtValue: (v) => `$${num(v, 2)}tr`,
          fmtTick: (v) => `$${num(v, 1)}tr`,
          marks: [{ x: 1998, label: '1998' }, { x: 2020, label: '2020' }],
          labelHost: 'GDP at current prices',
        });
        mountTips(gdpHost);
      }

      const growthHost = root.querySelector('#growth-chart');
      if (growthHost) {
        growthHost.innerHTML = barChart({
          rows: points(since(S.gdpgrow, 1990)),
          height: 300,
          zero: true,
          fmtValue: (v) => `${num(v, 2)}%`,
          fmtTick: (v) => `${num(v, 0)}%`,
          labelHost: 'Annual GDP growth',
        });
        mountTips(growthHost);
      }

      const sectorHost = root.querySelector('#sector-bar');
      if (sectorHost) {
        sectorHost.innerHTML = shareBar({ rows: sectors, height: 38, labelHost: 'GDP by sector, 2024' });
        mountTips(sectorHost);
      }

      const drawEco = (key) => {
        const config = switcher[key] || switcher.prices;
        const host = root.querySelector('#eco-chart');
        const head = root.querySelector('#eco-head');
        const title = root.querySelector('#eco-title');
        const note = root.querySelector('#eco-note');
        if (!host) return;
        host.innerHTML = lineChart({
          series: config.series,
          height: 300,
          fmtValue: config.fmt,
          fmtTick: config.tick,
          marks: key === 'prices' ? [{ x: 1998, label: '1998' }] : [],
          labelHost: config.title,
        });
        if (head) head.textContent = config.head;
        if (title) title.textContent = config.title;
        if (note) note.textContent = config.note;
        mountTips(host);
      };
      drawEco('prices');
      mountSegments(root, (name, value) => {
        if (name === 'ecometric') drawEco(value);
      });
      mountTables(root, { 'eco-years': { columns, rows, sort: { key: 'year', dir: 'desc' } } });
      mountTips(root);
    },
  };
}
