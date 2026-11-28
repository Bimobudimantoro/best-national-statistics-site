// Charts in plain SVG, drawn from the site's own data. No library, no canvas, no network: every mark is a
// string of SVG that the browser lays out. Each chart scales to the width of its container through a viewBox.

export const PALETTE = {
  ink: '#17211f',
  muted: '#5f6b64',
  rule: '#ded3bf',
  grid: '#ebe2d1',
  paper: '#fffdf6',
  brick: '#ad3f28',
  brickSoft: '#c9634a',
  teal: '#1c5c55',
  tealSoft: '#4d8a80',
  gold: '#b9832c',
  blue: '#3a5f86',
  faint: '#8a938b',
};

export const regionColor = {
  Sumatra: '#ad3f28',
  Java: '#1c5c55',
  'Bali & Nusa Tenggara': '#b9832c',
  Kalimantan: '#3a5f86',
  Sulawesi: '#6b7f9a',
  Maluku: '#8a938b',
  Papua: '#c3b9a4',
};

/** A flat [year, value, …] list becomes [{x, y}] points. */
export function points(flat) {
  const out = [];
  for (let i = 0; i < flat.length - 1; i += 2) out.push({ x: flat[i], y: flat[i + 1] });
  return out;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const round = (n) => Math.round(n * 100) / 100;

/** Human-friendly tick values for an axis. */
export function niceTicks(min, max, count = 5) {
  const span = max - min || Math.abs(max) || 1;
  for (let n = count; n <= count + 4; n += 1) {
    const rough = span / n;
    const magnitude = Math.pow(10, Math.floor(Math.log10(rough)));
    const norm = rough / magnitude;
    const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * magnitude;
    const start = Math.ceil(min / step - 1e-9) * step;
    const ticks = [];
    for (let v = start; v <= max + step * 1e-9; v += step) ticks.push(Number(v.toPrecision(12)));
    if (ticks.length >= 4 && ticks.length <= 8) return ticks;
  }
  return [min, (min + max) / 2, max];
}

function extent(rows) {
  let min = Infinity;
  let max = -Infinity;
  for (const p of rows) {
    if (p.y < min) min = p.y;
    if (p.y > max) max = p.y;
  }
  if (!Number.isFinite(min)) return { min: 0, max: 1 };
  if (min === max) return { min: min - 1, max: max + 1 };
  return { min, max };
}

const tip = (label, value) => `${esc(label)} · <b>${esc(value)}</b>`;

function axisY(ticks, y, left, right, fmt) {
  return ticks
    .map(
      (t) => `<g class="grid"><line x1="${left}" x2="${right}" y1="${round(y(t))}" y2="${round(y(t))}"></line>
<text class="axis" x="${left - 8}" y="${round(y(t) + 3.5)}" text-anchor="end">${esc(fmt(t))}</text></g>`,
    )
    .join('');
}

/** Year labels on a step that divides the span, so every decade reads evenly and the last year is kept. */
function yearTicks(rows) {
  const first = rows[0].x;
  const last = rows[rows.length - 1].x;
  const span = last - first;
  const step = [1, 2, 5, 10, 15, 20, 25, 50, 100].find((s) => span / s <= 9) || 100;
  const picked = rows.filter((p) => p.x % step === 0);
  if (!picked.length || picked[0].x - first > step * 0.55) picked.unshift(rows[0]);
  if (picked[picked.length - 1].x !== last) picked.push(rows[rows.length - 1]);
  return picked;
}

function xLabels(rows, x, yBottom) {
  return yearTicks(rows)
    .map((p) => `<text class="axis" x="${round(x(p.x))}" y="${yBottom + 16}" text-anchor="middle">${esc(p.x)}</text>`)
    .join('');
}

const W = 820;

/**
 * Line chart, one or more series. opts: { series:[{label, color, rows}], height, fmtValue, fmtTick,
 * area, zero, marks:[{x,label}], every, endLabel }
 */
export function lineChart(opts) {
  const {
    series = [],
    height = 260,
    fmtValue = (v) => String(v),
    fmtTick = fmtValue,
    area = false,
    zero = false,
    marks = [],
    endLabel = true,
    labelHost = '',
    hideAxis = false,
  } = opts;
  const all = series.flatMap((s) => s.rows);
  if (!all.length) return '<p class="note">No data for this range.</p>';
  const vw = hideAxis ? 300 : W;
  const left = hideAxis ? 2 : 52;
  const right = hideAxis ? vw - 2 : vw - 16;
  const top = hideAxis ? 6 : 34;
  const bottom = hideAxis ? height - 6 : height - 34;
  const { min, max } = extent(all);
  const lo = zero ? Math.min(0, min) : min;
  const ticks = niceTicks(lo, max, 5);
  const yMin = Math.min(lo, ticks[0]);
  const yMax = Math.max(max, ticks[ticks.length - 1]);
  const xMin = Math.min(...all.map((p) => p.x));
  const xMax = Math.max(...all.map((p) => p.x));
  const x = (v) => left + ((v - xMin) / (xMax - xMin || 1)) * (right - left);
  const y = (v) => bottom - ((v - yMin) / (yMax - yMin || 1)) * (bottom - top);

  const grid = hideAxis
    ? [0.25, 0.5, 0.75]
        .map((f) => `<line x1="${left}" x2="${right}" y1="${round(top + (bottom - top) * f)}" y2="${round(top + (bottom - top) * f)}" stroke="${PALETTE.grid}"></line>`)
        .join('')
    : axisY(ticks, y, left, right, fmtTick);
  const marksSvg = marks
    .map((m) => {
      const labelW = m.label.length * 5.6 + 8;
      const lx = Math.min(Math.max(x(m.x), left + labelW / 2), right - labelW / 2);
      return `<g><line x1="${round(x(m.x))}" x2="${round(x(m.x))}" y1="${top}" y2="${bottom}" stroke="${PALETTE.faint}" stroke-dasharray="2 3"></line>
<rect x="${round(lx - labelW / 2)}" y="${top + 1}" width="${round(labelW)}" height="13" fill="${PALETTE.paper}" opacity="0.88"></rect>
<text class="series-label" x="${round(lx)}" y="${top + 10.5}" text-anchor="middle" style="fill:${PALETTE.muted};font-size:10.5px">${esc(m.label)}</text></g>`;
    })
    .join('');

  const lines = series
    .map((s) => {
      if (!s.rows.length) return '';
      const d = s.rows.map((p, i) => `${i ? 'L' : 'M'}${round(x(p.x))},${round(y(p.y))}`).join(' ');
      const fill = area
        ? `<path d="${d} L${round(x(s.rows[s.rows.length - 1].x))},${bottom} L${round(x(s.rows[0].x))},${bottom} Z" fill="${s.color}" opacity="${series.length > 1 ? 0.08 : 0.1}"></path>`
        : '';
      return `${fill}<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round"></path>`;
    })
    .join('');

  const hits = (hideAxis ? [] : series)
    .map((s) => {
      const band = Math.max(6, (right - left) / Math.max(1, s.rows.length));
      return s.rows
        .map(
          (p) =>
            `<rect class="hit" data-tip="${tip(p.x, fmtValue(p.y))}" x="${round(x(p.x) - band / 2)}" y="${top}" width="${round(band)}" height="${bottom - top}"></rect>`,
        )
        .join('');
    })
    .join('');

  const ends = endLabel && !hideAxis
    ? series
        .map((s) => {
          const last = s.rows[s.rows.length - 1];
          return `<g><circle cx="${round(x(last.x))}" cy="${round(y(last.y))}" r="3.2" fill="${s.color}"></circle>
<text class="value-label" x="${round(x(last.x))}" y="${round(Math.min(bottom - 4, Math.max(top + 11, y(last.y) - 9)))}" text-anchor="end">${esc(fmtValue(last.y))}</text></g>`;
        })
        .join('')
    : '';

  return `<div class="chart" data-chart="${esc(labelHost)}"><svg viewBox="0 0 ${vw} ${height}" role="img" aria-label="${esc(labelHost)}">
${grid}${marksSvg}${lines}${ends}
<line x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}" stroke="${PALETTE.rule}"></line>
${hideAxis ? '' : xLabels(all, x, bottom)}
${hits}
</svg><div class="tip"></div></div>`;
}

/** Vertical bars, optionally diverging around zero (negative values hang below the baseline). */
export function barChart(opts) {
  const {
    rows = [],
    height = 240,
    fmtValue = (v) => String(v),
    fmtTick = fmtValue,
    color = PALETTE.teal,
    negativeColor = PALETTE.brick,
    zero = false,
    labelHost = '',
  } = opts;
  if (!rows.length) return '';
  const left = 52;
  const right = W - 16;
  const top = 32;
  const bottom = height - 36;
  const { min, max } = extent(rows);
  const lo = Math.min(0, min);
  const ticks = niceTicks(min, max, 4);
  const yMin = Math.min(lo, ticks[0]);
  const yMax = Math.max(max, ticks[ticks.length - 1]);
  const y = (v) => bottom - ((v - yMin) / (yMax - yMin || 1)) * (bottom - top);
  const band = (right - left) / rows.length;
  const barW = Math.max(3, Math.min(26, band * 0.62));
  const base = zero ? y(0) : bottom;
  const bars = rows
    .map((p, i) => {
      const cx = left + band * (i + 0.5);
      const yv = y(p.y);
      const topY = Math.min(yv, base);
      const h = Math.max(1, Math.abs(base - yv));
      const fill = p.y < 0 ? negativeColor : p.color || color;
      return `<g class="pt" data-tip="${tip(p.x, fmtValue(p.y))}"><rect x="${round(cx - barW / 2)}" y="${round(topY)}" width="${round(barW)}" height="${round(h)}" fill="${fill}"></rect></g>`;
    })
    .join('');
  const labels = yearTicks(rows)
    .map((p) => {
      const idx = rows.indexOf(p);
      return `<text class="axis" x="${round(left + band * (idx + 0.5))}" y="${bottom + 17}" text-anchor="middle">${esc(p.x)}</text>`;
    })
    .join('');
  return `<div class="chart" data-chart="${esc(labelHost)}"><svg viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(labelHost)}">
${axisY(ticks, y, left, right, fmtTick)}
${bars}${zero ? `<line x1="${left}" x2="${right}" y1="${round(base)}" y2="${round(base)}" stroke="${PALETTE.ink}"></line>` : ''}
${labels}</svg><div class="tip"></div></div>`;
}

/** Ranked horizontal bars: a list of {name, value} sorted by the caller, drawn largest at the top. */
export function rankedBars(opts) {
  const { rows = [], color = PALETTE.teal, fmtValue = (v) => String(v), labelHost = '' } = opts;
  if (!rows.length) return '';
  const VW = 600;
  const rowH = 30;
  const h = rows.length * rowH + 8;
  const nameW = 138;
  const valueW = 76;
  const max = Math.max(...rows.map((r) => r.value));
  const bars = rows
    .map((r, i) => {
      const y = 6 + i * rowH;
      const w = (r.value / max) * (VW - nameW - valueW - 16) || 0;
      return `<g class="pt" data-tip="${tip(r.name, fmtValue(r.value))}">
<text x="0" y="${y + 15}" style="font-family:var(--sans);font-size:12.5px;fill:${PALETTE.ink}">${esc(r.name)}</text>
<rect x="${nameW}" y="${y + 3}" width="${round(w)}" height="16" fill="${r.color || color}"></rect>
<text x="${VW - 2}" y="${y + 16}" text-anchor="end" style="font-family:var(--mono);font-size:12px;fill:${PALETTE.ink}">${esc(fmtValue(r.value))}</text></g>`;
    })
    .join('');
  return `<div class="chart" data-chart="${esc(labelHost)}"><svg viewBox="0 0 ${VW} ${h}" role="img" aria-label="${esc(labelHost)}">${bars}</svg><div class="tip"></div></div>`;
}

/** One horizontal bar split into shares: the composition of a whole. */
export function shareBar(opts) {
  const { rows = [], height = 34, labelHost = '' } = opts;
  const total = rows.reduce((s, r) => s + r.share, 0) || 1;
  let x = 0;
  const rects = rows
    .filter((r) => r.share > 0)
    .map((r) => {
      const w = (r.share / total) * W;
      const rect = `<rect class="pt" data-tip="${tip(r.name, `${r.share.toFixed(1)}%`)}" x="${round(x)}" y="0" width="${round(Math.max(1, w - 1))}" height="${height}" fill="${r.color}"></rect>`;
      x += w;
      return rect;
    })
    .join('');
  return `<div class="chart" data-chart="${esc(labelHost)}"><svg viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(labelHost)}">${rects}</svg><div class="tip"></div></div>`;
}

/** Donut with a centre label. rows: {name, share, color}. */
export function donut(opts) {
  const { rows = [], size = 230, centre = '', sub = '', labelHost = '' } = opts;
  const total = rows.reduce((s, r) => s + r.share, 0) || 1;
  const r = size / 2 - 6;
  const rIn = r * 0.62;
  let angle = -Math.PI / 2;
  const arcs = rows
    .map((row) => {
      const sweep = (row.share / total) * Math.PI * 2;
      const a0 = angle;
      const a1 = angle + sweep;
      angle = a1;
      const large = sweep > Math.PI ? 1 : 0;
      const p = (rad, a) => `${round(size / 2 + rad * Math.cos(a))},${round(size / 2 + rad * Math.sin(a))}`;
      const d = `M${p(r, a0)} A${r},${r} 0 ${large} 1 ${p(r, a1)} L${p(rIn, a1)} A${rIn},${rIn} 0 ${large} 0 ${p(rIn, a0)} Z`;
      return `<path class="pt" data-tip="${tip(row.name, `${row.share.toFixed(1)}%`)}" d="${d}" fill="${row.color}" stroke="${PALETTE.paper}" stroke-width="1.5"></path>`;
    })
    .join('');
  return `<div class="chart" data-chart="${esc(labelHost)}"><svg viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(labelHost)}" style="max-width:${size}px;margin:0 auto">
${arcs}
<text x="${size / 2}" y="${size / 2 - 2}" text-anchor="middle" style="font-family:var(--serif);font-size:26px;fill:var(--ink)">${esc(centre)}</text>
<text x="${size / 2}" y="${size / 2 + 16}" text-anchor="middle" class="series-label">${esc(sub)}</text></svg><div class="tip"></div></div>`;
}

/** Population pyramid: male to the left, female to the right, age bands down the middle. */
export function pyramid(opts) {
  const { rows: bands = [], height = 430, labelHost = 'Population pyramid' } = opts;
  const rows = [...bands].reverse();
  const left = 8;
  const right = W - 8;
  const top = 12;
  const rowH = (height - top - 8) / rows.length;
  const half = (right - left) / 2;
  const centre = left + half;
  const max = Math.max(...rows.map((r) => Math.max(r.male, r.female)));
  const scale = (v) => (v / max) * (half - 62);
  const bars = rows
    .map((r, i) => {
      const y = top + i * rowH + rowH * 0.16;
      const h = rowH * 0.68;
      const m = scale(r.male);
      const f = scale(r.female);
      return `<g class="pt" data-tip="${esc(r.band)} · <b>${r.male >= 1000 ? (r.male / 1000).toFixed(2) + 'm men' : r.male + 'k men'}</b> / <b>${r.female >= 1000 ? (r.female / 1000).toFixed(2) + 'm women' : r.female + 'k women'}</b>">
<rect x="${round(centre - 46 - m)}" y="${round(y)}" width="${round(m)}" height="${round(h)}" fill="${PALETTE.teal}"></rect>
<rect x="${round(centre + 46)}" y="${round(y)}" width="${round(f)}" height="${round(h)}" fill="${PALETTE.brick}"></rect>
<text class="axis" x="${round(centre)}" y="${round(y + h / 2 + 3.5)}" text-anchor="middle" style="font-size:10.5px">${esc(r.band)}</text></g>`;
    })
    .join('');
  return `<div class="chart" data-chart="${esc(labelHost)}"><svg viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(labelHost)}">
${bars}
<line x1="${round(centre)}" x2="${round(centre)}" y1="${top - 4}" y2="${height - 2}" stroke="${PALETTE.rule}"></line>
<text class="series-label" x="${left + 4}" y="${height - 2}" text-anchor="start" style="fill:${PALETTE.teal};font-weight:600">Men</text>
<text class="series-label" x="${right - 4}" y="${height - 2}" text-anchor="end" style="fill:${PALETTE.brick};font-weight:600">Women</text>
</svg><div class="tip"></div></div>`;
}

/** Scatter of two indicators, one dot per province, coloured by island group. */
export function scatter(opts) {
  const {
    rows = [],
    height = 340,
    xLabel = '',
    yLabel = '',
    colorFor = () => PALETTE.teal,
    fmtX = (v) => String(v),
    fmtY = (v) => String(v),
    labelHost = '',
  } = opts;
  if (!rows.length) return '';
  const left = 56;
  const right = W - 18;
  const top = 18;
  const bottom = height - 46;
  const xs = rows.map((r) => r.x);
  const ys = rows.map((r) => r.y);
  const xTicks = niceTicks(Math.min(...xs), Math.max(...xs), 5);
  const yTicks = niceTicks(Math.min(...ys), Math.max(...ys), 5);
  const xMin = Math.min(...xs, xTicks[0]);
  const xMax = Math.max(...xs, xTicks[xTicks.length - 1]);
  const yMin = Math.min(...ys, yTicks[0]);
  const yMax = Math.max(...ys, yTicks[yTicks.length - 1]);
  const x = (v) => left + ((v - xMin) / (xMax - xMin || 1)) * (right - left);
  const y = (v) => bottom - ((v - yMin) / (yMax - yMin || 1)) * (bottom - top);
  const dots = rows
    .map(
      (r) => `<g class="pt" data-tip="${esc(r.name)} · <b>${esc(fmtX(r.x))} ${esc(xLabel)}</b>, <b>${esc(fmtY(r.y))} ${esc(yLabel)}</b>">
<circle cx="${round(x(r.x))}" cy="${round(y(r.y))}" r="6" fill="${colorFor(r)}" fill-opacity="0.82" stroke="${PALETTE.paper}" stroke-width="1.2"></circle></g>`,
    )
    .join('');
  const axis = yTicks
    .map(
      (t) => `<line x1="${left}" x2="${right}" y1="${round(y(t))}" y2="${round(y(t))}" stroke="${PALETTE.grid}"></line>
<text class="axis" x="${left - 8}" y="${round(y(t) + 3.5)}" text-anchor="end">${esc(fmtY(t))}</text>`,
    )
    .join('');
  const xAxis = xTicks
    .map((t) => `<text class="axis" x="${round(x(t))}" y="${bottom + 16}" text-anchor="middle">${esc(fmtX(t))}</text>`)
    .join('');
  return `<div class="chart" data-chart="${esc(labelHost)}"><svg viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(labelHost)}">
${axis}${dots}
<line x1="${left}" x2="${right}" y1="${bottom}" y2="${bottom}" stroke="${PALETTE.rule}"></line>
${xAxis}
<text class="series-label" x="${right}" y="${bottom + 32}" text-anchor="end">${esc(xLabel)} →</text>
<text class="series-label" x="${left}" y="${top - 4}" text-anchor="start">${esc(yLabel)} ↑</text>
</svg><div class="tip"></div></div>`;
}

/** A province treemap: area is population, colour is island group. Bigger provinces are labelled. */
export function treemap(opts) {
  const { rows = [], height = 380, labelHost = 'Provinces by population', onPick = 'province' } = opts;
  const items = [...rows].sort((a, b) => b.value - a.value);
  const total = items.reduce((s, r) => s + r.value, 0) || 1;
  const rects = squarify(
    items.map((r) => ({ ...r, area: (r.value / total) * W * height })),
    0,
    0,
    W,
    height,
  );
  const cells = rects
    .map((r) => {
      const showName = r.w > 54 && r.h > 30;
      const showValue = r.w > 66 && r.h > 44;
      const name = fitText(shortName(r.name), r.w);
      const value = fitText(r.label, r.w);
      return `<g class="pt" data-tip="${esc(r.name)} · <b>${esc(r.label)}</b>" data-${onPick}="${esc(r.name)}" tabindex="0" role="button" aria-label="${esc(r.name)}, ${esc(r.label)}">
<rect x="${round(r.x)}" y="${round(r.y)}" width="${round(Math.max(0, r.w - 1.5))}" height="${round(Math.max(0, r.h - 1.5))}" fill="${r.color}"></rect>
${showName ? `<text class="tname" x="${round(r.x + 5)}" y="${round(r.y + 14)}">${esc(name)}</text>` : ''}
${showValue ? `<text class="tval" x="${round(r.x + 5)}" y="${round(r.y + 27)}">${esc(value)}</text>` : ''}</g>`;
    })
    .join('');
  return `<div class="chart treemap" data-chart="${esc(labelHost)}"><svg viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(labelHost)}">${cells}</svg><div class="tip"></div></div>`;
}

/** Trim a label to the width of its cell, at 5.6px a character. */
function fitText(text, width) {
  const room = Math.max(1, Math.floor((width - 10) / 5.6));
  return text.length > room ? `${text.slice(0, Math.max(1, room - 1))}…` : text;
}

function shortName(name) {
  return name
    .replace('Bangka Belitung Islands', 'Bangka Belitung')
    .replace('West Nusa Tenggara', 'NTB')
    .replace('East Nusa Tenggara', 'NTT')
    .replace('Riau Islands', 'Kep. Riau')
    .replace('North Sumatra', 'N. Sumatra')
    .replace('South Sumatra', 'S. Sumatra')
    .replace('West Sumatra', 'W. Sumatra')
    .replace('West Java', 'W. Java')
    .replace('Central Java', 'C. Java')
    .replace('East Java', 'E. Java')
    .replace('West Kalimantan', 'W. Kalimantan')
    .replace('Central Kalimantan', 'C. Kalimantan')
    .replace('South Kalimantan', 'S. Kalimantan')
    .replace('East Kalimantan', 'E. Kalimantan')
    .replace('North Kalimantan', 'N. Kalimantan')
    .replace('North Sulawesi', 'N. Sulawesi')
    .replace('Central Sulawesi', 'C. Sulawesi')
    .replace('South Sulawesi', 'S. Sulawesi')
    .replace('Southeast Sulawesi', 'SE. Sulawesi')
    .replace('West Sulawesi', 'W. Sulawesi')
    .replace('North Maluku', 'N. Maluku')
    .replace('West Papua', 'W. Papua')
    .replace('Southwest Papua', 'SW. Papua')
    .replace('Central Papua', 'C. Papua')
    .replace('Highland Papua', 'Highland')
    .replace('South Papua', 'S. Papua');
}

// Squarified treemap (Bruls, Huizing & van Wijk). Rows are already scaled to area.
function squarify(items, x, y, w, h) {
  const out = [];
  let rest = items.slice();
  let box = { x, y, w, h };
  while (rest.length) {
    const short = Math.min(box.w, box.h);
    const row = [rest[0]];
    let i = 1;
    let worst = worstRatio(row, short);
    while (i < rest.length) {
      const next = [...row, rest[i]];
      const ratio = worstRatio(next, short);
      if (ratio > worst) break;
      row.push(rest[i]);
      worst = ratio;
      i += 1;
    }
    const sum = row.reduce((s, r) => s + r.area, 0);
    const thickness = sum / short;
    let cursor = 0;
    for (const r of row) {
      const len = r.area / thickness;
      if (box.w >= box.h) {
        out.push({ ...r, x: box.x, y: box.y + cursor, w: thickness, h: len });
      } else {
        out.push({ ...r, x: box.x + cursor, y: box.y, w: len, h: thickness });
      }
      cursor += len;
    }
    if (box.w >= box.h) {
      box = { x: box.x + thickness, y: box.y, w: box.w - thickness, h: box.h };
    } else {
      box = { x: box.x, y: box.y + thickness, w: box.w, h: box.h - thickness };
    }
    rest = rest.slice(row.length);
  }
  return out;
}

function worstRatio(row, short) {
  const sum = row.reduce((s, r) => s + r.area, 0) || 1;
  const thickness = sum / short;
  let worst = 0;
  for (const r of row) {
    const len = r.area / thickness;
    const ratio = Math.max(thickness / len, len / thickness);
    if (ratio > worst) worst = ratio;
  }
  return worst;
}

/** A small inline line, no axes, for a table cell or a reading. */
export function sparkline(flat, opts = {}) {
  const { width = 84, height = 26, color = PALETTE.teal, fill = true } = opts;
  const rows = points(flat);
  if (rows.length < 2) return '';
  const { min, max } = extent(rows);
  const x = (v) => 1 + ((v - rows[0].x) / (rows[rows.length - 1].x - rows[0].x || 1)) * (width - 2);
  const y = (v) => height - 2 - ((v - min) / (max - min || 1)) * (height - 4);
  const d = rows.map((p, i) => `${i ? 'L' : 'M'}${round(x(p.x))},${round(y(p.y))}`).join(' ');
  const area = fill ? `<path d="${d} L${round(x(rows[rows.length - 1].x))},${height} L${round(x(rows[0].x))},${height} Z" fill="${color}" opacity="0.12"></path>` : '';
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true" style="display:block;width:100%;height:${height}px">${area}<path d="${d}" fill="none" stroke="${color}" stroke-width="1.6"></path></svg>`;
}

/** Attach hover readouts to every chart inside a container. Called once per page render. */
export function mountTips(root) {
  root.querySelectorAll('.chart').forEach((chart) => {
    const box = chart.querySelector('.tip');
    if (!box) return;
    chart.addEventListener('pointermove', (event) => {
      const target = event.target.closest('[data-tip]');
      if (!target || !chart.contains(target)) {
        box.style.opacity = '0';
        return;
      }
      const rect = chart.getBoundingClientRect();
      box.innerHTML = target.getAttribute('data-tip');
      box.style.opacity = '1';
      box.style.left = `${event.clientX - rect.left}px`;
      box.style.top = `${event.clientY - rect.top}px`;
    });
    chart.addEventListener('pointerleave', () => {
      box.style.opacity = '0';
    });
  });
}
