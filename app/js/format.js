// Number and text formatting. One job: turn a figure into the way the atlas prints it, so a chart, a table
// and a headline all say 5.03% and 51.18m the same way.

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Thousands-separated fixed-point number, no locale surprises. */
export function num(value, dp = 0) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  const fixed = Math.abs(value).toFixed(dp);
  const [whole, fraction] = fixed.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${value < 0 ? '−' : ''}${grouped}${fraction ? '.' + fraction : ''}`;
}

export const int = (v) => num(v, 0);
export const dec = (v) => num(v, 1);
export const two = (v) => num(v, 2);
export const pct = (v, dp = 1) => `${num(v, dp)}%`;
export const usd = (v) => `$${num(v, 0)}`;

export function signed(value, dp = 2, suffix = '') {
  const arrow = value > 0 ? '▲' : value < 0 ? '▼' : '■';
  return `${arrow} ${num(Math.abs(value), dp)}${suffix}`;
}

export function billion(value) {
  return value >= 1000 ? `$${num(value / 1000, 2)}tr` : `$${num(value, 1)}bn`;
}

/** The last published point of a flat [year, value, …] series. */
export function latest(flat) {
  if (!flat || flat.length < 2) return { year: null, value: null };
  return { year: flat[flat.length - 2], value: flat[flat.length - 1] };
}

/** The point a year or more before the last one, for a year-on-year change. */
export function previous(flat, years = 1) {
  if (!flat || flat.length < 4) return { year: null, value: null };
  const lastYear = flat[flat.length - 2];
  for (let i = flat.length - 4; i >= 0; i -= 2) {
    if (flat[i] <= lastYear - years) return { year: flat[i], value: flat[i + 1] };
  }
  return { year: null, value: null };
}

/** A flat series cut to years >= from. */
export function since(flat, from) {
  const out = [];
  for (let i = 0; i < flat.length - 1; i += 2) if (flat[i] >= from) out.push(flat[i], flat[i + 1]);
  return out;
}

export function yearRange(flat) {
  return flat && flat.length ? `${flat[0]}–${flat[flat.length - 2]}` : '';
}

export function mean(values) {
  return values.reduce((s, v) => s + v, 0) / (values.length || 1);
}

export function percentChange(from, to) {
  if (!from) return 0;
  return ((to - from) / from) * 100;
}

/** Editorial date: 5 December 2026. */
export function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months[m - 1]} ${y}`;
}

export function shortDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y.slice(2)}`;
}
