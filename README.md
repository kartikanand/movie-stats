# movie-stats

Reads a CSV of movies you've watched, looks each one up on [OMDb](https://www.omdbapi.com/), and prints your most-watched genres, actors and directors.

## Setup

```sh
pip install -r requirements.txt
export OMDB_API_KEY=<your key>   # free key from https://www.omdbapi.com/apikey.aspx
```

## Usage

Put a `watched.csv` with `Name` and `Year` columns in the working directory, then run:

```sh
python parser.py
```

Output:

```
Most loved genres
[...]
Most loved actors
[...]
Most loved directors
[...]
```

If several items tie for the highest count, all of them are listed.

## Files

- `parser.py`: reads the CSV and queries OMDb
- `moviestats.py`: the `MovieStats` class that counts genres, actors and directors
