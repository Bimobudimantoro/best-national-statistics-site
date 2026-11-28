// Sources & method: provenance, definitions, the limits of the data, and how the site itself is built.

import { indicators } from '../../data/series.js';
import { provinces, regionOrder } from '../../data/bps.js';

const families = [
  { name: 'National accounts', series: 'GDP, growth, per head, sectors', source: 'World Bank WDI; BPS', vintage: '2025', note: 'Constant 2015 prices for growth; current prices for levels.' },
  { name: 'Population', series: 'Total, growth, age bands, fertility, urban', source: 'World Bank WDI; BPS projections', vintage: '2025', note: 'Mid-year estimates; provincial totals may differ from the national total.' },
  { name: 'Prices and jobs', series: 'Inflation, unemployment', source: 'World Bank WDI (ILO modelled)', vintage: '2025', note: 'BPS survey unemployment is higher than the ILO model.' },
  { name: 'Household welfare', series: 'Poverty, Gini, stunting, schooling', source: 'World Bank WDI; BPS Susenas', vintage: '2024–25', note: 'Consumption-based measures, surveyed twice a year.' },
  { name: 'Trade', series: 'Exports, imports, partners, commodities, arrivals', source: 'World Bank WDI; BPS', vintage: '2024–25', note: 'Balance-of-payments totals for goods and services; BPS merchandise totals for partners.' },
  { name: 'Provinces', series: 'Population, GRDP per head, poverty, HDI', source: 'BPS provincial accounts', vintage: '2024', note: '38 provinces after the 2022–23 Papua split.' },
  { name: 'Environment', series: 'Forest, agricultural land, PM2.5, renewables', source: 'World Bank WDI', vintage: '2022–25', note: 'Forest uses the FAO definition; PM2.5 is population-weighted.' },
];

export function view() {
  const themes = [...new Set(indicators.map((i) => i.theme))];
  return {
    title: 'Sources & method',
    html: `<div class="page"><div class="wrap">
  <p class="eyebrow">Section 07 <span>· Method</span></p>
  <h1 style="font-size:clamp(34px,4.6vw,54px);line-height:1.02;max-width:20ch">Where every number comes from</h1>
  <p class="lede" style="margin-top:14px">The atlas publishes nothing it cannot attribute. ${indicators.length} series come from the World Bank's World Development Indicators; the province accounts, the age structure, the sector split and the trade partners are BPS releases typed into the site's own files. Nothing is fetched when you open a page.</p>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">01</span> &nbsp;Data families and vintages</h2>
      <p>Seven families, their publishers, at the vintage a reader should quote.</p>
    </div>
    <div class="tablewrap">
      <table class="data">
        <caption>What each family covers, who published it and the latest year it reaches</caption>
        <thead><tr><th>Family</th><th>Series</th><th>Publisher</th><th class="num">Vintage</th><th>Note</th></tr></thead>
        <tbody>
          ${families.map((f) => `<tr><td>${f.name}</td><td>${f.series}</td><td>${f.source}</td><td class="num">${f.vintage}</td><td style="white-space:normal;min-width:220px">${f.note}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
    <p class="src" style="margin-top:8px">World Bank figures retrieved 28 November 2026 through the World Development Indicators API, series by series; BPS figures from its 2024–26 releases. ${themes.length} themes, ${provinces.length} provinces, one edition.</p>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">02</span> &nbsp;Definitions that change the answer</h2>
      <p>Most disputes about Indonesian statistics are disputes about the definition, not the arithmetic.</p>
    </div>
    <div class="grid grid--2">
      <div class="panel"><h3>Poverty</h3><p style="margin-bottom:0">BPS counts a person poor if their monthly consumption is below the national line — about Rp 550,000 in 2024, enough for 2,100 calories and a small non-food allowance. The World Bank's $2.15-a-day line is a different basket and gives a similar but not identical count.</p></div>
      <div class="panel"><h3>Unemployment</h3><p style="margin-bottom:0">BPS counts a person as unemployed only if they have no work, are looking for it, and would start within two weeks. The ILO model used on the <a href="#/economy">economy page</a> smooths survey gaps and reads lower. Neither counts the underemployed, who work fewer hours than they want.</p></div>
      <div class="panel"><h3>GDP</h3><p style="margin-bottom:0">Levels are at current prices, converted at market exchange rates. Growth is at constant 2015 prices, so it is free of exchange-rate and price effects. Per-head figures divide by mid-year population, which is itself an estimate.</p></div>
      <div class="panel"><h3>Stunting</h3><p style="margin-bottom:0">A child under five is stunted if their height is more than two standard deviations below the median for their age. It is a stock measure of past undernutrition, not of hunger today, which is why it falls slowly even when incomes rise.</p></div>
      <div class="panel"><h3>Human development index</h3><p style="margin-bottom:0">The UNDP index combines life expectancy, mean and expected years of schooling, and gross national income per head. It is a geometric mean, so a country cannot buy a high score with income alone.</p></div>
      <div class="panel"><h3>GRDP per head</h3><p style="margin-bottom:0">Provincial product divided by provincial population. It measures what is produced in a province, not what its residents earn: Jakarta's figure counts commuters' output and mining provinces count resources extracted by firms headquartered elsewhere.</p></div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">03</span> &nbsp;What this atlas does not do</h2>
      <p>Four limits, stated plainly.</p>
    </div>
    <div class="grid grid--2">
      <div class="panel"><h3>No forecasts</h3><p style="margin-bottom:0">Every figure is published data. Where the text says what may happen — an ageing population, a widening surplus — it is describing a trend in the series on the page, not projecting a value.</p></div>
      <div class="panel"><h3>No seasonal adjustment</h3><p style="margin-bottom:0">Quarterly releases are quoted as published. Annual series hide the quarter-to-quarter pattern, which matters for harvests and for Ramadan.</p></div>
      <div class="panel"><h3>One vintage at a time</h3><p style="margin-bottom:0">Revised figures replace older ones; the atlas does not keep a revision history. If a number matters to a decision, cite the release, not this page.</p></div>
      <div class="panel"><h3>No district detail</h3><p style="margin-bottom:0">The 38 provinces are the finest geography here. Indonesia has 514 districts and about 83,000 villages, and the variation inside a province is often larger than between provinces.</p></div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">04</span> &nbsp;How the site is built</h2>
      <p>Plain files, no build step, no framework, no request.</p>
    </div>
    <div class="grid grid--2">
      <div>
        <p>Eight pages are hash routes over one document. The shell — router, navigation and dateline — is a single module; each section is its own module, imported only when a visitor opens it, so the first load is the frame and a stylesheet rather than the whole atlas.</p>
        <p>Every chart is hand-written SVG: a line, bar, ranked bar, donut, pyramid, scatter and treemap, each in <code>charts.js</code>, each scaling with the width of its card. There is no charting library, no web font, no analytics and no cookie.</p>
        <p>The tables are sortable and the explorer exports a CSV built in the browser from the rows on screen. The only interaction that leaves the page is none: nothing is sent anywhere.</p>
        <p class="src">Code: MIT. Text and charts: LAJU, 2026 edition. Data: the publishers named above, under their own terms.</p>
      </div>
      <div class="panel">
        <h3>Colophon</h3>
        <ul style="padding-left:18px">
          <li><strong>Type:</strong> the system serif for headings and figures, the system sans for text, a monospace for numbers — no downloaded fonts.</li>
          <li><strong>Palette:</strong> paper #f4eee1, ink #17211f, brick #ad3f28, teal #1c5c55, gold #b9832c, blue #3a5f86.</li>
          <li><strong>Accessibility:</strong> text meets WCAG AA contrast, tables are keyboard-sortable, charts carry a written value in every tooltip, motion is off when the reader asks for reduced motion.</li>
          <li><strong>Regions:</strong> ${regionOrder.length} island groups, ${provinces.length} provinces.</li>
          <li><strong>Edition:</strong> 2026.1, November 2026.</li>
        </ul>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">05</span> &nbsp;Cite this page</h2>
      <p>For a school essay, a memo or a headline.</p>
    </div>
    <div class="panel">
      <p style="font-family:var(--mono);font-size:13px;margin-bottom:8px">LAJU, <em>Statistical Atlas of Indonesia</em>, 2026 edition. Figure: [indicator], [year], from [publisher], as presented in the [section] section of this atlas.</p>
      <p style="margin-bottom:0" class="note">Replace the bracketed parts with what the card or table says. If a figure needs a primary citation, cite the publisher's own release: BPS, <em>Statistical Yearbook of Indonesia</em>, or the World Bank's World Development Indicators, series code printed in the explorer.</p>
    </div>
  </section>
</div></div>`,
    mount() {},
  };
}
