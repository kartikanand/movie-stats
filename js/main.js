import { parseCsv, toCsv } from './csv.js';
import { byId, byTitle, search } from './omdb.js';
import { ranking } from './stats.js';

const $ = (id) => document.getElementById(id);
// the list lives in memory only
const movies = new Map();
let results = [];
let active = -1;
let pending = null;
let timer = 0;

const status = (message) => { $('status').textContent = message; };
const key = () => $('key').value.trim();

function poster(img, url) {
  if (url && url !== 'N/A') img.src = url;
  else img.removeAttribute('src');
}

function closeSuggestions() {
  clearTimeout(timer);
  pending?.abort();
  results = [];
  active = -1;
  $('suggestions').hidden = true;
  $('query').setAttribute('aria-expanded', 'false');
  $('query').removeAttribute('aria-activedescendant');
}

function showSuggestions(found) {
  results = found;
  active = -1;
  $('suggestions').replaceChildren(...found.map((movie, i) => {
    const item = $('suggestion-template').content.firstElementChild.cloneNode(true);
    item.id = `suggestion-${i}`;
    poster(item.querySelector('img'), movie.Poster);
    item.querySelector('.title').textContent = movie.Title;
    item.querySelector('.year').textContent = movie.Year;
    item.addEventListener('click', () => add(movie.imdbID));
    return item;
  }));
  $('suggestions').hidden = !found.length;
  $('query').setAttribute('aria-expanded', String(found.length > 0));
}

function highlight(index) {
  active = (index + results.length) % results.length;
  [...$('suggestions').children].forEach((item, i) => item.setAttribute('aria-selected', String(i === active)));
  $('query').setAttribute('aria-activedescendant', `suggestion-${active}`);
  $('suggestions').children[active].scrollIntoView({ block: 'nearest' });
}

// Wait for a pause in typing, to spare the daily request limit.
$('query').addEventListener('input', () => {
  closeSuggestions();
  status('');
  const title = $('query').value.trim();
  if (title.length < 3) return;
  timer = setTimeout(async () => {
    pending = new AbortController();
    const { signal } = pending;
    status('Searching…');
    try {
      const found = await search(title, key(), signal);
      if (signal.aborted) return;
      showSuggestions(found);
      status(found.length ? '' : 'No movies match that title.');
    } catch (error) {
      if (!signal.aborted) status(error.message);
    }
  }, 400);
});

$('query').addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeSuggestions();
  if (!results.length) return;
  if (event.key === 'ArrowDown') highlight(active + 1);
  else if (event.key === 'ArrowUp') highlight(active < 0 ? -1 : active - 1);
  else if (event.key === 'Enter') add(results[Math.max(active, 0)].imdbID);
  else return;
  event.preventDefault();
});

async function add(id) {
  closeSuggestions();
  $('query').value = '';
  if (movies.has(id)) return status('That one is already on your list.');
  status('Adding…');
  try {
    const movie = await byId(id, key());
    if (!movie) throw new Error('OMDb has no details for that title.');
    movies.set(movie.imdbID, movie);
    status(`Added ${movie.Title}.`);
    render();
  } catch (error) {
    status(error.message);
  }
}

function render() {
  const list = [...movies.values()];
  $('empty').hidden = list.length > 0;
  $('content').hidden = list.length === 0;
  $('export').disabled = list.length === 0;
  $('count').textContent = list.length;

  $('movies').replaceChildren(...list.toReversed().map((movie) => {
    const item = $('movie-template').content.firstElementChild.cloneNode(true);
    poster(item.querySelector('img'), movie.Poster);
    item.querySelector('.title').textContent = movie.Title;
    item.querySelector('.meta').textContent = [movie.Year, movie.Director].filter((v) => v && v !== 'N/A').join(' · ');
    const remove = item.querySelector('.remove');
    remove.setAttribute('aria-label', `Remove ${movie.Title}`);
    remove.addEventListener('click', () => { movies.delete(movie.imdbID); status(''); render(); });
    return item;
  }));

  $('stats').replaceChildren(...[['Genres', 'Genre'], ['Actors', 'Actors'], ['Directors', 'Director']].map(([title, field]) => {
    const top = ranking(list, field);
    const card = document.createElement('article');
    card.appendChild(document.createElement('h3')).textContent = `Top ${title.toLowerCase()}`;
    const rows = card.appendChild(document.createElement('ol'));
    for (const { name, count } of top) {
      const row = rows.appendChild(document.createElement('li'));
      row.appendChild(document.createElement('span')).textContent = name;
      row.appendChild(document.createElement('span')).textContent = count;
      const bar = row.appendChild(document.createElement('span'));
      bar.className = 'bar';
      bar.style.setProperty('--share', `${(count / top[0].count) * 100}%`);
    }
    return card;
  }));
}

$('import').addEventListener('click', () => $('file').click());
$('file').addEventListener('change', async () => {
  const [file] = $('file').files;
  if (!file) return;
  $('import').disabled = true;
  const missing = [];
  let added = 0;
  try {
    const rows = parseCsv(await file.text());
    if (!rows.length || !('Name' in rows[0])) throw new Error('The CSV needs a header row with Name and Year.');
    for (const [i, row] of rows.entries()) {
      status(`Importing ${i + 1} of ${rows.length}…`);
      const movie = await byTitle(row.Name.trim(), row.Year?.trim(), key());
      if (!movie) { missing.push(row.Name); continue; }
      if (!movies.has(movie.imdbID)) added++;
      movies.set(movie.imdbID, movie);
      render();
    }
    status(`Imported ${added}.` + (missing.length ? ` Not found: ${missing.join(', ')}` : ''));
  } catch (error) {
    status(added ? `Stopped after ${added}: ${error.message}` : error.message);
  } finally {
    $('import').disabled = false;
    $('file').value = '';
  }
});

$('export').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([toCsv([...movies.values()])], { type: 'text/csv' }));
  Object.assign(document.createElement('a'), { href: url, download: 'watched.csv' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
});
