const $ = (id) => document.getElementById(id);
const KEY_NAME = 'movie-stats:omdb-key';

$('key').value = localStorage.getItem(KEY_NAME) || '';
$('forget').hidden = !$('key').value;
$('forget').addEventListener('click', () => {
  localStorage.removeItem(KEY_NAME);
  $('key').value = '';
  $('forget').hidden = true;
});

async function lookUp(row, key) {
  const params = new URLSearchParams({ t: cleanName(row.Name), y: row.Year.trim(), apikey: key });
  const response = await fetch(`https://www.omdbapi.com/?${params}`);
  const movie = await response.json();
  if (movie.Response === 'False' && movie.Error !== 'Movie not found!') {
    throw new Error(movie.Error);
  }
  return movie.Response === 'False' ? null : movie;
}

function show(movies) {
  for (const [title, key] of [['genres', 'Genre'], ['actors', 'Actors'], ['directors', 'Director']]) {
    const { count, items } = topItems(movies, key);
    if (!items.length) continue;
    const heading = document.createElement('h2');
    heading.textContent = `Most loved ${title} (${count} ${count === 1 ? 'movie' : 'movies'})`;
    const list = document.createElement('ul');
    for (const item of items) {
      list.appendChild(document.createElement('li')).textContent = item;
    }
    $('results').append(heading, list);
  }
}

$('form').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('run').disabled = true;
  $('results').replaceChildren();

  try {
    const rows = parseCsv(await $('file').files[0].text());
    if (!rows.length || !('Name' in rows[0]) || !('Year' in rows[0])) {
      throw new Error('The CSV needs a header row with Name and Year, and at least one movie.');
    }

    const movies = [];
    const missing = [];
    for (const [i, row] of rows.entries()) {
      $('status').textContent = `Looking up ${i + 1} of ${rows.length}...`;
      const movie = await lookUp(row, $('key').value.trim());
      // saved only once OMDb has accepted it
      localStorage.setItem(KEY_NAME, $('key').value.trim());
      $('forget').hidden = false;
      if (movie) movies.push(movie);
      else missing.push(row.Name);
    }

    show(movies);
    $('status').textContent = `Found ${movies.length} of ${rows.length}.` +
      (missing.length ? ` Not found: ${missing.join(', ')}` : '');
  } catch (error) {
    $('status').textContent = `Error: ${error.message}`;
  } finally {
    $('run').disabled = false;
  }
});
