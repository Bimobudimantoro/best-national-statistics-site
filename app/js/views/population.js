// Population: the pyramid, the growth curve and the three age shares that decide the next thirty years.

import { series } from '../../data/series.js';
import { ageBands } from '../../data/bps.js';
import { lineChart, pyramid, mountTips, points, PALETTE } from '../charts.js';
import { num, latest } from '../format.js';
import { mountSegments } from '../widgets.js';

const S = series;
const total = ageBands.reduce((sum, b) => sum + b.male + b.female, 0);

const chartOptions = {
  growth: {
    title: 'Population growth, % a year',
    series: [{ label: 'Growth', color: PALETTE.teal, rows: points(S.popgrow) }],
    fmt: (v) => `${num(v, 2)}%`,
    tick: (v) => `${num(v, 1)}%`,
    note: 'The rate fell below 1% in 2018 and has stayed there, even as the absolute number keeps rising.',
  },
  fertility: {
    title: 'Total fertility rate, births per woman',
    series: [{ label: 'Fertility', color: PALETTE.brick, rows: points(S.tfr) }],
    fmt: (v) => num(v, 2),
    tick: (v) => num(v, 1),
    note: 'Replacement level is 2.1. Indonesia crossed below it in the 2010s and has kept falling.',
  },
  urban: {
    title: 'Urban share of population, %',
    series: [{ label: 'Urban', color: PALETTE.blue, rows: points(S.urban) }],
    fmt: (v) => `${num(v, 1)}%`,
    tick: (v) => `${num(v, 0)}%`,
    note: 'In 1990 fewer than a third of Indonesians lived in a city; today more than half do.',
  },
};

export function view() {
  const pop = latest(S.pop);
  const growth = latest(S.popgrow);
  const tfr = latest(S.tfr);
  const old = latest(S.old);
  const young = latest(S.young);
  const working = latest(S.working);

  return {
    title: 'Population & households',
    html: `<div class="page"><div class="wrap">
  <p class="eyebrow">Section 01 <span>· Population</span></p>
  <h1 style="font-size:clamp(34px,4.6vw,54px);line-height:1.02;max-width:18ch">A young country, turning middle-aged</h1>
  <p class="lede" style="margin-top:14px">Indonesia added 197 million people in sixty-five years, but its fertility rate has fallen below replacement and its growth rate below 1%. The pyramid is narrowing at the bottom for the first time in the republic's history.</p>

  <dl class="facts">
    <div class="fact"><dt>Population, ${pop.year}</dt><dd>${num(pop.value, 1)}<small>m</small></dd></div>
    <div class="fact"><dt>Growth</dt><dd>${num(growth.value, 2)}%<small> a year</small></dd></div>
    <div class="fact"><dt>Fertility</dt><dd>${num(tfr.value, 2)}<small> births</small></dd></div>
    <div class="fact"><dt>Aged 65+</dt><dd>${num(old.value, 1)}%<small> of total</small></dd></div>
    <div class="fact"><dt>Life expectancy</dt><dd>${num(latest(S.le).value, 1)}<small> years</small></dd></div>
  </dl>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">01</span> &nbsp;The shape of 285 million lives</h2>
      <p>Five-year age bands, 2025 mid-year projection. The bulge at 25–34 is the cohort born just before the 1997 crisis; the narrower base is the next generation.</p>
    </div>
    <div class="grid grid--2">
      <div class="plate">
        <div class="plate__head"><h3>Population pyramid, 2025</h3><span class="src">thousands of people</span></div>
        <div class="plate__body">
          <div id="pyramid"></div>
          <p class="src" style="margin-top:8px">BPS mid-year projection, five-year bands. Men on the left, women on the right; each bar is the band's population in thousands.</p>
          <p class="note" style="margin-top:8px;margin-bottom:0">The pyramid still has a broad base, but the 0–4 band is narrower than 5–9 and 10–14: for the first time in the republic's history, the youngest cohort is not the largest.</p>
        </div>
      </div>
      <div>
        <div class="plate">
          <div class="plate__head"><h3>Age shares since 1960</h3><span class="src">% of population</span></div>
          <div class="plate__body">
            <div id="age-chart"></div>
            <ul class="legend" style="margin-top:8px">
              <li><span class="swatch" style="background:${PALETTE.teal}"></span>0–14 <span class="src">${num(young.value, 1)}%</span></li>
              <li><span class="swatch" style="background:${PALETTE.brick}"></span>15–64 <span class="src">${num(working.value, 1)}%</span></li>
              <li><span class="swatch" style="background:${PALETTE.gold}"></span>65+ <span class="src">${num(old.value, 1)}%</span></li>
            </ul>
          </div>
        </div>
        <div class="panel" style="margin-top:14px">
          <h3>The dividend, and its expiry</h3>
          <p>For four decades Indonesia had a rising share of working-age people and a falling share of children: a demographic dividend worth perhaps a percentage point of growth a year. The working-age share peaked around ${working.year} at ${num(working.value, 1)}%; from here the share of over-65s climbs and the dividend becomes a dependency cost.</p>
          <p style="margin-bottom:0">In ${old.year}, ${num(old.value, 1)}% of the population was 65 or older — about 21 million people. By the 2040s the statistical office expects that share to double.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">02</span> &nbsp;Three measures of a slowing country</h2>
      <div class="controls"><div class="seg" data-seg="popmetric" role="group" aria-label="Population measure">
        <button type="button" data-value="growth" aria-pressed="true">Growth</button>
        <button type="button" data-value="fertility" aria-pressed="false">Fertility</button>
        <button type="button" data-value="urban" aria-pressed="false">Urban</button>
      </div></div>
    </div>
    <div class="grid grid--1-2">
      <div>
        <h3 id="metric-title" style="font-size:19px">Population growth, % a year</h3>
        <p class="note" id="metric-note" style="margin-top:6px">The rate fell below 1% in 2018 and has stayed there, even as the absolute number keeps rising.</p>
        <p class="lede" style="font-size:14px;margin-top:14px">A growth rate near zero is not a small change in a country of this size. At ${num(growth.value, 2)}% a year Indonesia still adds roughly ${num((pop.value * growth.value) / 100, 1)} million people annually — about the population of Bandung — but it will stop growing within a generation on current trends.</p>
        <p class="src">Source: World Bank WDI, series SP.POP.GROW, SP.DYN.TFRT.IN, SP.URB.TOTL.IN.ZS; BPS projections for the age bands.</p>
      </div>
      <div class="plate">
        <div class="plate__head"><h3 id="metric-head">Growth</h3><span class="src">1960–2025</span></div>
        <div class="plate__body"><div id="metric-chart"></div></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">03</span> &nbsp;Where the people are</h2>
      <p>Java holds 56% of the population on 7% of the land. The five largest provinces are shown; the full set is on <a href="#/regions">Regions</a>.</p>
    </div>
    <div class="tablewrap">
      <table class="data">
        <caption>Five largest provinces by population, 2024, with the national average for context</caption>
        <thead><tr><th>Province</th><th class="num">Population</th><th class="num">Share of Indonesia</th><th class="num">Growth 2010–24</th><th>Island group</th></tr></thead>
        <tbody>
          <tr><td>West Java</td><td class="num">51.18m</td><td class="num">18.2%</td><td class="num">1.1%</td><td>Java</td></tr>
          <tr><td>East Java</td><td class="num">41.44m</td><td class="num">14.7%</td><td class="num">0.5%</td><td>Java</td></tr>
          <tr><td>Central Java</td><td class="num">37.62m</td><td class="num">13.4%</td><td class="num">0.7%</td><td>Java</td></tr>
          <tr><td>North Sumatra</td><td class="num">15.48m</td><td class="num">5.5%</td><td class="num">1.1%</td><td>Sumatra</td></tr>
          <tr><td>Banten</td><td class="num">12.43m</td><td class="num">4.4%</td><td class="num">1.9%</td><td>Java</td></tr>
        </tbody>
      </table>
    </div>
    <p class="src" style="margin-top:8px">BPS provincial population estimates, 2024. Shares use a national total of 281.6 million and may not sum to 100 because of rounding. <a href="#/regions">See all 38 provinces →</a></p>
  </section>
</div></div>`,
    mount(root) {
      const shape = root.querySelector('#pyramid');
      if (shape) {
        shape.innerHTML = pyramid({ rows: ageBands, height: 430, labelHost: 'Population pyramid 2025' });
        mountTips(shape);
      }

      const ages = root.querySelector('#age-chart');
      if (ages) {
        ages.innerHTML = lineChart({
          series: [
            { label: '0–14', color: PALETTE.teal, rows: points(S.young) },
            { label: '15–64', color: PALETTE.brick, rows: points(S.working) },
            { label: '65+', color: PALETTE.gold, rows: points(S.old) },
          ],
          height: 250,
          fmtValue: (v) => `${num(v, 1)}%`,
          fmtTick: (v) => `${num(v, 0)}%`,
          endLabel: false,
          labelHost: 'Age shares since 1960',
        });
        mountTips(ages);
      }

      const drawMetric = (key) => {
        const config = chartOptions[key] || chartOptions.growth;
        const host = root.querySelector('#metric-chart');
        const head = root.querySelector('#metric-head');
        const title = root.querySelector('#metric-title');
        const note = root.querySelector('#metric-note');
        if (!host) return;
        host.innerHTML = lineChart({
          series: config.series,
          height: 300,
          area: true,
          fmtValue: config.fmt,
          fmtTick: config.tick,
          labelHost: config.title,
        });
        if (head) head.textContent = key.charAt(0).toUpperCase() + key.slice(1);
        if (title) title.textContent = config.title;
        if (note) note.textContent = config.note;
        mountTips(host);
      };
      drawMetric('growth');
      mountSegments(root, (name, value) => {
        if (name === 'popmetric') drawMetric(value);
      });
      mountTips(root);
    },
  };
}
