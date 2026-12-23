# movie-stats

Build a list of movies you've watched and see your top genres, actors and directors. Search by title with poster suggestions, or import a CSV, with data from [OMDb](https://www.omdbapi.com/).

**Demo:** https://kartikanand.github.io/movie-stats/

You need a free [OMDb API key](https://www.omdbapi.com/apikey.aspx). The key and your list are kept in memory only, so export the list to CSV if you want to keep it.

Plain HTML, CSS and JavaScript modules, with no dependencies and no build step.

## Run locally

```sh
python3 -m http.server
```

Then open http://localhost:8000.

## Test

```sh
node --test
```
