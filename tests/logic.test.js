import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, toCsv } from '../js/csv.js';
import { ranking } from '../js/stats.js';

test('CSV handles quoted commas, CRLF and blank lines', () => {
  assert.deepEqual(parseCsv('Name,Year\r\n"Heat, The",1995\r\n\r\n'), [{ Name: 'Heat, The', Year: '1995' }]);
});

test('an exported list can be imported again', () => {
  const text = toCsv([{ Title: 'Say "Anything", Again', Year: '1989' }]);
  assert.deepEqual(parseCsv(text), [{ Name: 'Say "Anything", Again', Year: '1989' }]);
});

test('ranking counts, sorts and ignores N/A', () => {
  const movies = [{ Genre: 'Drama, Crime' }, { Genre: 'Drama' }, { Genre: 'N/A' }];
  assert.deepEqual(ranking(movies, 'Genre'), [{ name: 'Drama', count: 2 }, { name: 'Crime', count: 1 }]);
});
