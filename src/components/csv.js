// Reading and writing CSV files in the browser. Nothing is sent anywhere.

/** CSV text -> array of rows of trimmed cells. Handles quotes, and the ; or tab separators some Excel versions write. */
export function parseCsv(text) {
  const src = text.replace(/^\ufeff/, '');
  const firstLine = src.slice(0, src.search(/[\r\n]|$/));
  const count = (c) => firstLine.split(c).length;
  const sep = [',', ';', '\t'].reduce((best, c) => (count(c) > count(best) ? c : best));

  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const endCell = () => { row.push(cell.trim()); cell = ''; };
  const endRow = () => { endCell(); rows.push(row); row = []; };
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (src[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && !cell.trim()) { cell = ''; quoted = true; }
    else if (c === sep) endCell();
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      endRow();
    } else cell += c;
  }
  if (cell || row.length) endRow();
  return rows;
}

export function downloadText(text, filename) {
  // BOM so Excel opens Khmer text as UTF-8
  const blob = new Blob(['\ufeff' + text.replace(/^\ufeff/, '')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** rows: array of arrays of cells */
export function downloadCsv(rows, filename) {
  const quote = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  downloadText(rows.map((cells) => cells.map(quote).join(',')).join('\r\n'), filename);
}
