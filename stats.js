// Parse CSV text into objects keyed by the header row. Handles quoted fields.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const input = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (input[i + 1] === '"') field += input[++i];
      else quoted = false;
    } else if (c === '"' && field === '') {
      quoted = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && input[i + 1] === '\n') i++;
      rows.push([...row, field]);
      row = [];
      field = '';
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length) rows.push([...row, field]);

  const [header = [], ...body] = rows;
  return body
    .filter((r) => r.some((value) => value.trim() !== ''))
    .map((r) => Object.fromEntries(header.map((name, i) => [name.trim(), r[i] ?? ''])));
}

// Punctuation is stripped because it often gets a better title match.
function cleanName(name) {
  return name.replace(/[^\s\p{L}\p{N}]+/gu, '').trim();
}

// Return every item that ties for the highest count across the movies.
function topItems(movies, key) {
  const counts = new Map();
  for (const movie of movies) {
    for (const item of (movie[key] || '').split(', ')) {
      const value = item.trim();
      if (value && value !== 'N/A') counts.set(value, (counts.get(value) || 0) + 1);
    }
  }
  const count = Math.max(0, ...counts.values());
  const items = [...counts].filter(([, n]) => n === count).map(([item]) => item);
  return { count, items };
}
