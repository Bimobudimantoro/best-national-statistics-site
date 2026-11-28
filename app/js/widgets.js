// Interface pieces that carry behaviour: sortable tables, segmented controls, legend toggles, CSV export.
// Loaded by the pages that need them, not by the first load.

import { esc } from './format.js';

/**
 * A table with sortable heads. columns: { key, label, num, width, fmt }. rows: objects. rowAttrs: (row) => string.
 */
export function table({ id, caption, columns, rows, sort, rowAttrs = () => '', highlight = () => '' }) {
  return `<div class="tablewrap" data-table="${esc(id)}">${tableInner({ caption, columns, rows, sort, rowAttrs, highlight })}</div>`;
}

function tableInner({ caption, columns, rows, sort, rowAttrs = () => '', highlight = () => '' }) {
  const head = columns
    .map((c) => {
      const active = sort && sort.key === c.key;
      const arrow = active ? `<span class="arrow">${sort.dir === 'asc' ? '↑' : '↓'}</span>` : '';
      return `<th class="${c.num ? 'num' : ''}"${c.width ? ` style="width:${c.width}"` : ''}><button type="button" data-sort="${esc(c.key)}" aria-label="Sort by ${esc(c.label)}${active ? (sort.dir === 'asc' ? ', descending next' : ', ascending next') : ''}">${esc(c.label)}${arrow}</button></th>`;
    })
    .join('');
  const body = rows
    .map(
      (row) =>
        `<tr ${rowAttrs(row)} class="${highlight(row)}">${columns
          .map((c) => `<td class="${c.num ? 'num' : ''}">${c.fmt ? c.fmt(row[c.key], row) : esc(row[c.key])}</td>`)
          .join('')}</tr>`,
    )
    .join('');
  return `<table class="data">${caption ? `<caption>${caption}</caption>` : ''}<thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

const compare = (a, b) => {
  if (typeof a === 'string' || typeof b === 'string') return String(a).localeCompare(String(b));
  return (a ?? 0) - (b ?? 0);
};

/** Wire every [data-table] in root to its config; sorting re-renders that table in place. */
export function mountTables(root, configs) {
  root.querySelectorAll('[data-table]').forEach((host) => {
    const config = configs[host.getAttribute('data-table')];
    if (!config) return;
    host.addEventListener('click', (event) => {
      const button = event.target.closest('[data-sort]');
      if (!button) return;
      const key = button.getAttribute('data-sort');
      const dir = config.sort && config.sort.key === key && config.sort.dir === 'asc' ? 'desc' : 'asc';
      config.sort = { key, dir };
      const rows = [...config.rows].sort((a, b) => compare(a[key], b[key]) * (dir === 'asc' ? 1 : -1));
      host.innerHTML = tableInner({ ...config, rows, sort: config.sort });
      if (typeof config.onRender === 'function') config.onRender(host);
    });
  });
}

/** Segmented controls: one choice per group, calling back with the chosen value. */
export function mountSegments(root, onChange) {
  root.querySelectorAll('[data-seg]').forEach((group) => {
    const name = group.getAttribute('data-seg');
    group.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-value]');
      if (!button) return;
      group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      onChange(name, button.getAttribute('data-value'), group);
    });
  });
}

/** Legend toggles: a button per series, pressed means shown. */
export function legend(items) {
  return `<ul class="legend">${items
    .map(
      (item) =>
        `<li><button type="button" data-legend="${esc(item.id)}" aria-pressed="${item.on === false ? 'false' : 'true'}"${item.color ? ` style="--c:${item.color}"` : ''}><span class="swatch" style="background:${item.color || 'currentColor'}"></span>${esc(item.label)}</button></li>`,
    )
    .join('')}</ul>`;
}

export function mountLegend(root, onChange) {
  root.querySelectorAll('[data-legend]').forEach((button) => {
    button.addEventListener('click', () => {
      const on = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(on));
      onChange(button.getAttribute('data-legend'), on);
    });
  });
}

/** A CSV of the rows a table shows, built in memory, downloaded from a blob: no server involved. */
export function mountCsv(button, { filename, columns, rows }) {
  if (!button) return;
  button.addEventListener('click', () => {
    const quote = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const data = typeof rows === 'function' ? rows() : rows;
    const lines = [columns.map((c) => quote(c.label)).join(',')];
    for (const row of data) lines.push(columns.map((c) => quote(row[c.key])).join(','));
    const blob = new Blob([`\ufeff${lines.join('\n')}\n`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    button.textContent = 'CSV saved ✓';
    setTimeout(() => (button.textContent = 'Download CSV'), 2200);
  });
}

/** A one-line change readout used under a headline figure. */
export function delta(value, unit = '%', dp = 2) {
  const cls = value > 0 ? 'up' : value < 0 ? 'down' : 'flat';
  const arrow = value > 0 ? '▲' : value < 0 ? '▼' : '■';
  return `<span class="delta ${cls}">${arrow} ${Math.abs(value).toFixed(dp)}${unit}</span>`;
}
