// Trade: the surplus, who Indonesia sells to, what it sells, and the tourists who arrive.

import { series } from '../../data/series.js';
import { exportPartners, importPartners, commodities, arrivals, national } from '../../data/bps.js';
import { lineChart, barChart, rankedBars, mountTips, points, PALETTE } from '../charts.js';
import { num, latest, since, esc } from '../format.js';
import { mountSegments, table, mountTables } from '../widgets.js';

const S = series;

function balanceRows() {
  const rows = [];
  for (let y = 2000; y <= 2025; y += 1) {
    const find = (flat) => {
      for (let i = 0; i < flat.length - 1; i += 2) if (flat[i] === y) return flat[i + 1];
      return null;
    };
    const out = find(S.exports);
    const inn = find(S.imports);
    if (out !== null && inn !== null) rows.push({ x: y, y: out - inn });
  }
  return rows;
}

const ranked = {
  exports: { title: 'Where exports go', rows: exportPartners, color: PALETTE.teal, caption: 'US$ billion, 2024 · goods' },
  imports: { title: 'Where imports come from', rows: importPartners, color: PALETTE.brick, caption: 'US$ billion, 2024 · goods' },
  commodities: { title: 'What Indonesia sells', rows: commodities, color: PALETTE.gold, caption: 'US$ billion, 2024 · goods' },
};

function partnerTable(rows, total, label) {
  return rows.map((r) => ({
    name: r.name,
    value: r.value,
    share: (r.value / total) * 100,
    label,
  }));
}

export function view() {
  const exportsNow = latest(S.exports);
  const importsNow = latest(S.imports);
  const balance = exportsNow.value - importsNow.value;
  const openness = latest(S.trade);
  const tourists = { value: arrivals[arrivals.length - 1][1], year: arrivals[arrivals.length - 1][0] };
  const remit = latest(S.remit);
  const arrivalsSeries = arrivals.map(([year, value]) => ({ x: year, y: value }));

  const exportRows = partnerTable(exportPartners, 264.7, 'Export destination');
  const importRows = partnerTable(importPartners, 233.7, 'Import origin');
  const columns = [
    { key: 'name', label: 'Partner' },
    { key: 'value', label: 'US$ bn', num: true, fmt: (v) => num(v, 1) },
    { key: 'share', label: 'Share', num: true, fmt: (v) => `${num(v, 1)}%` },
  ];

  return {
    title: 'Trade & investment',
    html: `<div class="page"><div class="wrap">
  <p class="eyebrow">Section 03 <span>· Trade</span></p>
  <h1 style="font-size:clamp(34px,4.6vw,54px);line-height:1.02;max-width:19ch">A commodity exporter, moving downstream</h1>
  <p class="lede" style="margin-top:14px">Indonesia sells coal, palm oil and, increasingly, processed nickel. It has run a goods surplus every year since 2015 and a services deficit every year on record. One country buys more than a fifth of what it exports.</p>

  <dl class="facts">
    <div class="fact"><dt>Exports, ${exportsNow.year}</dt><dd>$${num(exportsNow.value, 0)}<small>bn</small></dd></div>
    <div class="fact"><dt>Imports, ${importsNow.year}</dt><dd>$${num(importsNow.value, 0)}<small>bn</small></dd></div>
    <div class="fact"><dt>Balance</dt><dd>$${num(balance, 0)}<small>bn</small></dd></div>
    <div class="fact"><dt>Openness</dt><dd>${num(openness.value, 1)}%<small> of GDP</small></dd></div>
    <div class="fact"><dt>Tourists, 2024</dt><dd>${num(tourists.value, 1)}<small>m</small></dd></div>
  </dl>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">01</span> &nbsp;Two lines that diverged in 2015</h2>
      <p>Goods and services, US$. The surplus arrived when commodity prices fell and imports of capital goods slowed — not because exports surged.</p>
    </div>
    <div class="grid grid--2">
      <div class="plate">
        <div class="plate__head"><h3>Exports and imports</h3><span class="src">US$ billion, balance of payments</span></div>
        <div class="plate__body">
          <div id="trade-chart"></div>
          <ul class="legend"><li><span class="swatch" style="background:${PALETTE.teal}"></span>Exports</li><li><span class="swatch" style="background:${PALETTE.brick}"></span>Imports</li></ul>
        </div>
      </div>
      <div class="plate">
        <div class="plate__head"><h3>Trade balance</h3><span class="src">US$ billion, exports minus imports</span></div>
        <div class="plate__body"><div id="balance-chart"></div></div>
      </div>
    </div>
    <p class="src" style="margin-top:8px">Source: World Bank WDI, BX.GSR.GNFS.CD and BM.GSR.GNFS.CD, goods and services in the balance of payments. Merchandise-only totals for 2024 were $264.7bn out and $233.7bn in (BPS).</p>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">02</span> &nbsp;Who, and what</h2>
      <div class="controls"><div class="seg" data-seg="traderank" role="group" aria-label="Trade ranking">
        <button type="button" data-value="exports" aria-pressed="true">Destinations</button>
        <button type="button" data-value="imports" aria-pressed="false">Origins</button>
        <button type="button" data-value="commodities" aria-pressed="false">Commodities</button>
      </div></div>
    </div>
    <div class="grid grid--2" style="align-items:start">
      <div class="plate">
        <div class="plate__head"><h3 id="rank-title">Where exports go</h3><span class="src" id="rank-caption">US$ billion, 2024 · goods</span></div>
        <div class="plate__body"><div id="rank-chart"></div></div>
      </div>
      <div>
        <p class="lede" style="font-size:15px">China takes ${num((exportPartners[0].value / 264.7) * 100, 1)}% of Indonesia’s goods exports and supplies ${num((importPartners[0].value / 233.7) * 100, 1)}% of its imports — a two-way dependence that runs through nickel, coal and electronics.</p>
        <p class="note">Since 2020 the government has banned raw nickel ore exports and required smelters at home. Nickel articles are now a top-ten export; the ore itself has left the list. The policy has raised export value and concentrated it further in one buyer.</p>
        <div class="panel">
          <h3>Services run the other way</h3>
          <p style="margin-bottom:0">Freight, insurance and travel usually put Indonesia in deficit: the services balance was −$18.6bn in 2024. Tourism is the largest single services export, at about $16.7bn of foreign exchange in 2024.</p>
        </div>
        <dl class="facts" style="margin:14px 0 0">
          <div class="fact"><dt>Remittances, ${remit.year}</dt><dd>$${num(remit.value, 1)}<small>bn</small></dd></div>
          <div class="fact"><dt>FDI, 2024</dt><dd>$${num(national.fdi.value, 1)}<small>bn</small></dd></div>
        </dl>
        <div class="plate" style="margin-top:14px">
          <div class="plate__head"><h3>Exports as a share of GDP</h3><span class="src">%</span></div>
          <div class="plate__body"><div id="share-chart"></div></div>
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">03</span> &nbsp;Tourism, before and after</h2>
      <p>Foreign arrivals fell from 16.1 million in 2019 to 1.6 million in 2021, then recovered to 13.9 million in 2024 — still below the pre-pandemic peak.</p>
    </div>
    <div class="grid grid--1-2">
      <div>
        <p class="lede" style="font-size:15px">Bali takes the headlines but not the whole market: more than half of arrivals enter through Jakarta and Batam, and ASEAN neighbours make up a large share of short-stay visitors.</p>
        <p class="note">Arrivals are BPS border counts — every foreign visitor, not only holidaymakers. The World Bank series stops in 2020 and reports a narrower concept.</p>
        <p class="src">Source: BPS, foreign visitor arrivals, 2010–2024.</p>
      </div>
      <div class="plate">
        <div class="plate__head"><h3>Foreign visitor arrivals</h3><span class="src">million a year</span></div>
        <div class="plate__body"><div id="arrivals-chart"></div></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section__head">
      <h2><span class="num">04</span> &nbsp;The partner list</h2>
      <p>Top ten export destinations, 2024, with their share of all goods exports. Sort by value or share.</p>
    </div>
    ${table({
      id: 'trade-partners',
      caption: 'Goods exports by destination, 2024 · top ten of $264.7bn',
      columns,
      rows: exportRows,
      sort: { key: 'value', dir: 'desc' },
    })}
    <p class="src" style="margin-top:8px">BPS, exports by destination country. Shares use total merchandise exports including oil and gas.</p>
  </section>
</div></div>`,
    mount(root) {
      const tradeHost = root.querySelector('#trade-chart');
      if (tradeHost) {
        tradeHost.innerHTML = lineChart({
          series: [
            { label: 'Exports', color: PALETTE.teal, rows: points(since(S.exports, 1990)) },
            { label: 'Imports', color: PALETTE.brick, rows: points(since(S.imports, 1990)) },
          ],
          height: 300,
          fmtValue: (v) => `$${num(v, 0)}bn`,
          fmtTick: (v) => `$${num(v, 0)}bn`,
          endLabel: false,
          marks: [{ x: 1998, label: '1998' }, { x: 2020, label: '2020' }],
          labelHost: 'Exports and imports',
        });
        mountTips(tradeHost);
      }

      const balanceHost = root.querySelector('#balance-chart');
      if (balanceHost) {
        balanceHost.innerHTML = barChart({
          rows: balanceRows(),
          height: 300,
          zero: true,
          fmtValue: (v) => `$${num(v, 1)}bn`,
          fmtTick: (v) => `$${num(v, 0)}bn`,
          labelHost: 'Trade balance',
        });
        mountTips(balanceHost);
      }

      const drawRank = (key) => {
        const config = ranked[key] || ranked.exports;
        const host = root.querySelector('#rank-chart');
        const title = root.querySelector('#rank-title');
        const caption = root.querySelector('#rank-caption');
        if (!host) return;
        host.innerHTML = rankedBars({
          rows: [...config.rows].sort((a, b) => b.value - a.value),
          color: config.color,
          fmtValue: (v) => `$${num(v, 1)}bn`,
          labelHost: config.title,
        });
        if (title) title.textContent = config.title;
        if (caption) caption.textContent = config.caption;
        mountTips(host);
      };
      drawRank('exports');
      mountSegments(root, (name, value) => {
        if (name === 'traderank') drawRank(value);
      });

      const shareHost = root.querySelector('#share-chart');
      if (shareHost) {
        shareHost.innerHTML = lineChart({
          series: [{ label: 'Exports', color: PALETTE.teal, rows: points(since(S.expgdp, 1990)) }],
          height: 190,
          area: true,
          fmtValue: (v) => `${num(v, 1)}%`,
          fmtTick: (v) => `${num(v, 0)}%`,
          endLabel: false,
          labelHost: 'Exports as a share of GDP',
        });
        mountTips(shareHost);
      }

      const arrivalsHost = root.querySelector('#arrivals-chart');
      if (arrivalsHost) {
        arrivalsHost.innerHTML = lineChart({
          series: [{ label: 'Arrivals', color: PALETTE.gold, rows: arrivalsSeries }],
          height: 280,
          area: true,
          fmtValue: (v) => `${num(v, 1)}m`,
          fmtTick: (v) => `${num(v, 0)}m`,
          marks: [{ x: 2020, label: 'borders closed' }],
          endLabel: false,
          labelHost: 'Foreign visitor arrivals',
        });
        mountTips(arrivalsHost);
      }

      mountTables(root, {
        'trade-partners': {
          columns,
          rows: exportRows,
          caption: 'Goods exports by destination, 2024 · top ten of $264.7bn',
          sort: { key: 'value', dir: 'desc' },
        },
      });
      mountTips(root);
    },
  };
}
