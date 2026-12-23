const URL_BASE = 'https://www.omdbapi.com/';

async function request(params, key, signal) {
  if (!key) throw new Error('Enter your OMDb API key first.');
  const response = await fetch(`${URL_BASE}?${new URLSearchParams({ ...params, apikey: key })}`, { signal });
  const body = await response.json().catch(() => ({ Response: 'False', Error: `HTTP ${response.status}` }));
  if (body.Response !== 'False') return body;
  // "nothing matched" is an answer, not a failure
  if (body.Error === 'Movie not found!') return null;
  throw new Error(body.Error);
}

export async function search(title, key, signal) {
  const body = await request({ s: title, type: 'movie' }, key, signal);
  return body?.Search ?? [];
}

export const byId = (id, key) => request({ i: id }, key);
export const byTitle = (title, year, key) => request({ t: title, ...(year && { y: year }) }, key);
