// The most frequent values of a comma-separated field, such as Actors.
export function ranking(movies, field, limit = 5) {
  const counts = new Map();
  for (const movie of movies) {
    for (const part of (movie[field] ?? '').split(',')) {
      const name = part.trim();
      if (name && name !== 'N/A') counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  return [...counts]
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
    .slice(0, limit)
    .map(([name, count]) => ({ name, count }));
}
