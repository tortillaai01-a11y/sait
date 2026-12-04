import test from 'node:test';
import assert from 'node:assert/strict';
import { chapters, filmPosition } from '../src/cinematic-timeline.js';
import { ranges } from '../src/master-film.js';

test('three film anchors select their own chapters and contacts follow the film', () => {
  const travel = 1600;
  const height = 1000;
  assert.deepEqual(chapters.map((stop) => filmPosition(stop * travel, travel, height).index), [0, 1, 2]);
  assert.equal(filmPosition(travel + height, travel, height).index, 3);
});

test('positions stay within the film and contacts when scrolling beyond their bounds', () => {
  assert.deepEqual(filmPosition(-50, 1600, 1000), { progress: 0, index: 0, fade: 0 });
  assert.deepEqual(filmPosition(3000, 1600, 1000), { progress: 1, index: 3, fade: 1 });
});

test('the road only fades once the sticky scene releases, with a reversible midpoint', () => {
  assert.equal(filmPosition(1600, 1600, 1000).fade, 0);
  assert.equal(filmPosition(2100, 1600, 1000).fade, 0.5);
  assert.ok(filmPosition(2200, 1600, 1000).fade > filmPosition(2100, 1600, 1000).fade);
  assert.equal(filmPosition(2600, 1600, 1000).fade, 1);
});

test('the three approved intervals progress in order without sharing frames', () => {
  assert.deepEqual(Object.keys(ranges), ['parts', 'service', 'cargo']);
  assert.deepEqual(Object.values(ranges), [[0, 59], [59, 121], [121, 198]]);
  let end = 0;
  for (const [start, stop] of Object.values(ranges)) {
    assert.equal(start, end);
    assert.ok(stop > start);
    end = stop;
  }
});
