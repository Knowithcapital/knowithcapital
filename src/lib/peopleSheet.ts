// Reads a list of people (name and email) from an Excel or CSV file, in the browser.

/** Splits a CSV line, honouring quoted fields. */
function splitCsv(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') { cur += '"'; i++; } else quoted = !quoted;
    } else if (ch === ',' && !quoted) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur);
  return out.map(s => s.trim());
}

/** Finds the name and email columns from a header row (falls back to detecting emails). */
function toRows(table: string[][]): { name: string; email: string }[] {
  if (table.length === 0) return [];
  const header = table[0].map(h => h.toLowerCase());
  let emailCol = header.findIndex(h => h.includes('email') || h.includes('e-mail'));
  let nameCol = header.findIndex(h => h === 'name' || h.includes('client') || h.includes('holder') || h.includes('name'));
  let body = table.slice(1);
  if (emailCol < 0) {
    // No header row — detect the column that holds emails
    body = table;
    emailCol = table[0].findIndex(c => /@/.test(c));
    nameCol = emailCol === 0 ? 1 : 0;
  }
  return body
    .map(r => ({ name: (r[nameCol] ?? '').toString().trim(), email: (r[emailCol] ?? '').toString().trim() }))
    .filter(r => r.email);
}

export async function readPeopleSheet(file: File): Promise<{ name: string; email: string }[]> {
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import('read-excel-file/browser');
    const table = await readSheet(file); // first sheet
    return toRows(table.map(r => r.map(c => (c == null ? '' : String(c)))));
  }
  const text = await file.text();
  return toRows(text.split(/\r?\n/).filter(l => l.trim()).map(splitCsv));
}
