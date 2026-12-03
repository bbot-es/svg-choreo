import test from 'node:test';
import assert from 'node:assert/strict';
import { interpolate, normaliseTracks } from '../src/timeline.js';

test('interpolate replaces choreography variables', () => {
  assert.equal(interpolate('Hola {user.name}', { user: { name: 'Ricardo' } }), 'Hola Ricardo');
});

test('normaliseTracks accepts a compact action track', () => {
  const [track] = normaliseTracks({ tracks: [{ target: 'wing', type: 'flap', times: 3 }] });
  assert.equal(track.target, 'wing');
  assert.equal(track.actions[0].type, 'flap');
});

test('normaliseTracks rejects a choreography without tracks', () => {
  assert.throws(() => normaliseTracks({}), /tracks array/);
});
