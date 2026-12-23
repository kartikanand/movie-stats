# movie-stats

Upload a CSV of movies you've watched and see your most-watched genres, actors and directors, looked up on [OMDb](https://www.omdbapi.com/). Plain HTML, CSS and JavaScript, with no dependencies and no build step.

**Demo:** https://kartikanand.github.io/movie-stats/

## Run locally

```sh
python3 -m http.server
```

Then open http://localhost:8000, enter your [OMDb API key](https://www.omdbapi.com/apikey.aspx) and choose a CSV:

```csv
Name,Year
Inception,2010
```

The key is sent only to OMDb and is not stored by the app. If several items tie for the highest count, all of them are listed.
