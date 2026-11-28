// The overview: the readings a visitor checks first, then population, output and the six sections that follow.
// Static markup plus three small interactions: the population range, the sector list and the dateline links.

import { series, indicators } from '../../data/series.js';
import { sectors, national, releases } from '../../data/bps.js';
import { lineChart, barChart, donut, sparkline, mountTips, points, PALETTE } from '../charts.js';
import { num, latest, previous, since, longDate, esc } from '../format.js';
import { mountSegments } from '../widgets.js';

const S = series;

function readingRows() {
  return [
    { id: 'pop', label: 'Population', note: 'estimate', fmt: (v) => `${num(v, 1)}<small> m</small>` },
    { id: 'gdp', label: 'GDP, current prices', note: '', fmt: (v) => `$${num(v / 1000, 2)}<small> tr</small>` },
    { id: 'gdppc', label: 'GDP per capita', note: '', fmt: (v) => `$${num(v, 0)}` },
    { id: 'le', label: 'Life expectancy', note: '', fmt: (v) => `${num(v, 1)}<small> yrs</small>` },
    { id: 'poverty', label: 'Poverty rate', note: '', fmt: (v) => `${num(v, 2)}<small> %</small>` },
  ]
    .map((r) => {
      const flat = S[r.id];
      const last = latest(flat);
      const change = previous(flat);
      const diff = change.value ? last.value - change.value : 0;
      return `<li><span class="lbl">${r.label}<br><span class="src">${last.year}${r.note ? ' · ' + r.note : ''}</span></span>
<span class="val">${r.fmt(last.value)}</span>
<span class="spark">${sparkline(flat, { color: r.id === 'poverty' ? PALETTE.brick : PALETTE.teal, width: 74, height: 24 })}</span></li>`;
    })
    .join('');
}

function themeCards() {
  const cards = [
    {
      href: '#/population',
      title: 'Population',
      text: 'A young country turning middle-aged: 285.7 million people, 1.0% a year, and a pyramid that is narrowing at the base.',
      stat: `${num(latest(S.pop).value, 1)}m people`,
      glyph: '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><g fill="#1c5c55"><rect x="4" y="9" width="14" height="4"/><rect x="2" y="16" width="16" height="4"/><rect x="5" y="23" width="13" height="4"/><rect x="8" y="30" width="10" height="4"/></g><g fill="#ad3f28"><rect x="27" y="9" width="13" height="4"/><rect x="26" y="16" width="15" height="4"/><rect x="27" y="23" width="13" height="4"/><rect x="28" y="30" width="10" height="4"/></g></svg>',
    },
    {
      href: '#/economy',
      title: 'Economy',
      text: 'Growth that has held near 5% for a decade, a manufacturing share slipping, and inflation back inside the central bank’s band.',
      stat: `${num(latest(S.gdpgrow).value, 2)}% growth`,
      glyph: '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><g fill="#1c5c55"><rect x="5" y="28" width="6" height="12"/><rect x="15" y="22" width="6" height="18"/><rect x="25" y="16" width="6" height="24"/><rect x="35" y="9" width="6" height="31"/></g></svg>',
    },
    {
      href: '#/trade',
      title: 'Trade',
      text: 'A commodity exporter moving downstream: coal, palm oil and nickel, and a surplus that has widened since 2020.',
      stat: `$${num(latest(S.exports).value - latest(S.imports).value, 1)}bn surplus`,
      glyph: '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><path d="M6 34 L18 12 L30 26 L40 10" fill="none" stroke="#1c5c55" stroke-width="3"/><circle cx="40" cy="10" r="4" fill="#ad3f28"/><path d="M6 40 H40" stroke="#8a938b" stroke-width="1.5"/></svg>',
    },
    {
      href: '#/society',
      title: 'Society',
      text: 'Schooling up, stunting down, and a welfare gap that runs along the archipelago’s eastern edge.',
      stat: `HDI ${num(national.hdi.value, 1)}`,
      glyph: '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><g fill="#1c5c55"><circle cx="12" cy="15" r="5"/><circle cx="27" cy="12" r="4"/><circle cx="38" cy="21" r="4"/></g><g fill="#ad3f28"><circle cx="16" cy="30" r="6"/><circle cx="33" cy="34" r="5"/></g></svg>',
    },
    {
      href: '#/regions',
      title: 'Regions',
      text: 'Half the population lives on Java. Income per head in Jakarta is six times that of East Nusa Tenggara.',
      stat: '38 provinces',
      glyph: '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><g fill="#1c5c55"><rect x="4" y="4" width="16" height="16"/><rect x="22" y="4" width="8" height="8"/><rect x="32" y="4" width="10" height="20"/></g><g fill="#ad3f28"><rect x="4" y="22" width="9" height="9"/><rect x="15" y="22" width="11" height="20"/><rect x="28" y="26" width="14" height="16"/></g></svg>',
    },
    {
      href: '#/explore',
      title: 'Explorer',
      text: 'Every series in one sortable table: 43 indicators, their latest value, the year it refers to and the body that published it.',
      stat: `${indicators.length} series`,
      glyph: '<svg width="46" height="46" viewBox="0 0 46 46" aria-hidden="true"><circle cx="20" cy="20" r="12" fill="none" stroke="#1c5c55" stroke-width="3"/><path d="M29 29 L40 40" stroke="#ad3f28" stroke-width="3"/></svg>',
    },
  ];
  return cards
    .map(
      (c) => `<a class="theme" href="${c.href}">
${c.glyph}
<h3>${c.title}</h3>
<p>${c.text}</p>
<span class="stat">${c.stat}</span></a>`,
    )
    .join('');
}

export function view() {
  const pop = latest(S.pop);
  const pop1960 = S.pop[1];
  const growth = latest(S.popgrow);
  const gdp = latest(S.gdp);
  const gdppc = latest(S.gdppc);

  return {
    title: 'Indonesia in numbers',
    html: `<div class="page">
<div class="wrap">
  <div class="hero">
    <div>
      <p class="eyebrow">National statistics <span>· 2026 edition</span></p>
      <h1>Indonesia,<br><em>measured</em>.</h1>
      <p class="lede">Six decades of population, prices and production in one atlas: ${indicators.length} national series and all 38 provinces, each figure printed with the year it refers to and the body that published it.</p>
      <div class="hero__links">
        <a class="btn btn--solid" href="#/economy">Read the economy</a>
        <a class="btn" href="#/regions">The 38 provinces</a>
        <a class="btn" href="#/method">How the data works</a>
      </div>
      <p class="src" style="margin-top:14px">285.7 million people · 17,508 islands · ${num(growth.value, 2)}% growth · ${num(gdppc.value / 1000, 1)}k dollars per head</p>
    </div>
    <div class="plate">
      <div class="plate__head"><h2>Latest readings</h2><span class="src">World Bank WDI · BPS</span></div>
      <div class="plate__body"><ul class="readings">${readingRows()}</ul></div>
    </div>
  </div>

  <section class="section" aria-labelledby="pop-band">
    <div class="section__head">
      <h2 id="pop-band"><span class="num">01</span> &nbsp;A population that tripled, then slowed</h2>
      <div class="controls">
        <div class="seg" data-seg="poprange" role="group" aria-label="Population chart range">
          <button type="button" data-value="1960" aria-pressed="true">Since 1960</button>
          <button type="button" data-value="1990" aria-pressed="false">Since 1990</button>
          <button type="button" data-value="2010" aria-pressed="false">Since 2010</button>
        </div>
      </div>
    </div>
    <div class="grid grid--1-2">
      <div>
        <p class="lede" style="font-size:15.5px">In 1960 Indonesia counted 88 million people. It added 197 million people in sixty-five years — nearly the population of Brazil today — but the annual increase has fallen from 1.8% in 1990 to ${num(growth.value, 1)}% today.</p>
        <dl class="facts">
          <div class="fact"><dt>1960</dt><dd>${num(pop1960, 1)}m</dd></div>
          <div class="fact"><dt>2025</dt><dd>${num(pop.value, 1)}m</dd></div>
          <div class="fact"><dt>Growth</dt><dd>${num(growth.value, 2)}%<small> a year</small></dd></div>
          <div class="fact"><dt>Urban share</dt><dd>${num(latest(S.urban).value, 1)}%<small> of people</small></dd></div>
        </dl>
        <p class="src" style="margin-top:10px">Source: World Bank World Development Indicators, series SP.POP.TOTL and SP.POP.GROW, retrieved 2026.</p>
      </div>
      <div class="plate">
        <div class="plate__head"><h3>Population, millions</h3><span class="src">1960–2025</span></div>
        <div class="plate__body"><div id="pop-chart"></div></div>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="output-band">
    <div class="section__head">
      <h2 id="output-band"><span class="num">02</span> &nbsp;Output, and what the output is made of</h2>
      <p>Current-price GDP reached $${num(gdp.value / 1000, 2)} trillion in ${gdp.year}. Growth has averaged 5.0% a year since 2000, with two interruptions.</p>
    </div>
    <div class="grid grid--2">
      <div class="plate">
        <div class="plate__head"><h3>GDP growth, % a year</h3><span class="src">1990–2025</span></div>
        <div class="plate__body"><div id="growth-chart"></div>
        <p class="src" style="margin-top:6px">The 1998 contraction (−13.1%) and the 2020 pandemic year (−2.1%) are the only two in the series.</p></div>
      </div>
      <div class="plate">
        <div class="plate__head"><h3>GDP by sector, 2024</h3><span class="src">BPS · share of GDP</span></div>
        <div class="plate__body">
          <div id="sector-chart"></div>
          <ul class="legend" style="margin-top:12px">
            ${sectors
              .slice(0, 6)
              .map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${esc(s.name)} <span class="src">${s.share}%</span></li>`)
              .join('')}
          </ul>
        </div>
      </div>
    </div>
  </section>

  <section class="section" aria-labelledby="themes-band">
    <div class="section__head">
      <h2 id="themes-band"><span class="num">03</span> &nbsp;Explore by theme</h2>
      <p>Every section opens with the figure that matters and ends with the table it came from.</p>
    </div>
    <div class="themes">${themeCards()}</div>
  </section>

  <section class="section" aria-labelledby="calendar-band">
    <div class="section__head">
      <h2 id="calendar-band"><span class="num">04</span> &nbsp;Next releases</h2>
      <p>The statistical office publishes on a fixed calendar. These are the dates a reader should keep.</p>
    </div>
    <div class="grid grid--1-2">
      <div class="plate">
        <div class="plate__head"><h3>Release calendar</h3><span class="src">BPS · 2026–27</span></div>
        <div class="plate__body">
          <ul class="releases">
            ${releases
              .map(
                (r) => `<li><time datetime="${r.date}">${longDate(r.date)}</time><a href="${r.href}">${esc(r.title)}</a><span class="tag">${esc(r.tag)}</span></li>`,
              )
              .join('')}
          </ul>
        </div>
      </div>
      <div>
        <div class="panel">
          <h3>How to read a figure here</h3>
          <p>Every number carries its year, because Indonesian statistics are revised: GDP for a year is published five times before it settles. A 2024 poverty rate and a 2025 growth rate are not a contradiction — they are the latest each publisher has signed off.</p>
          <p>Values are rounded as their source published them. Percentages are points, not proportional changes: from 9.4% to 9.0% is a fall of 0.4 points.</p>
          <p class="src" style="margin-bottom:0">Full provenance, definitions and caveats: <a href="#/method">Sources &amp; method</a>.</p>
        </div>
        <dl class="facts" style="margin-top:14px">
          <div class="fact"><dt>Capital</dt><dd style="font-size:15px">Jakarta</dd></div>
          <div class="fact"><dt>Provinces</dt><dd>38</dd></div>
          <div class="fact"><dt>Area</dt><dd>1.91<small>m km²</small></dd></div>
          <div class="fact"><dt>Currency</dt><dd style="font-size:15px">Rupiah</dd></div>
          <div class="fact"><dt>Manufacturing</dt><dd>${num(sectors[0].share, 1)}%<small> of GDP</small></dd></div>
        </dl>
      </div>
    </div>
  </section>
</div>
</div>`,
    mount(root) {
      const state = { from: 1960 };
      const drawPopulation = () => {
        const host = root.querySelector('#pop-chart');
        if (!host) return;
        host.innerHTML = lineChart({
          series: [{ label: 'Population', color: PALETTE.teal, rows: points(since(S.pop, state.from)) }],
          height: 290,
          area: true,
          fmtValue: (v) => `${num(v, 1)}m`,
          fmtTick: (v) => `${num(v, 0)}`,
          labelHost: 'Population of Indonesia',
        });
        mountTips(host);
      };
      drawPopulation();
      mountSegments(root, (name, value) => {
        if (name !== 'poprange') return;
        state.from = Number(value);
        drawPopulation();
      });

      const growthHost = root.querySelector('#growth-chart');
      if (growthHost) {
        growthHost.innerHTML = barChart({
          rows: points(since(S.gdpgrow, 1990)),
          height: 300,
          zero: true,
          fmtValue: (v) => `${num(v, 2)}%`,
          fmtTick: (v) => `${num(v, 0)}%`,
          labelHost: 'GDP growth by year',
        });
        mountTips(growthHost);
      }

      const sectorHost = root.querySelector('#sector-chart');
      if (sectorHost) {
        sectorHost.innerHTML = donut({
          rows: sectors,
          size: 236,
          centre: `${sectors[0].share}%`,
          sub: 'manufacturing',
          labelHost: 'GDP by sector',
        });
        mountTips(sectorHost);
      }
      mountTips(root);
    },
  };
}
