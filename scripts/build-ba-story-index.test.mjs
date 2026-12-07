import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { buildBaStoryIndex } from './build-ba-story-index.mjs';

test('builds a metadata-only index covering every BA recipe', () => {
  const episodes = buildBaStoryIndex();
  const library = JSON.parse(
    fs.readFileSync(new URL('./ba-library.json', import.meta.url), 'utf8'),
  );
  const generated = JSON.parse(
    fs.readFileSync(
      new URL('../src/generated/ba-stories.json', import.meta.url),
      'utf8',
    ),
  );

  assert.deepEqual(generated, episodes);
  assert.equal(episodes.length, library.length);
  assert.equal(
    new Set(episodes.map((episode) => episode.id)).size,
    library.length,
  );
  assert.ok(episodes.every((episode) => episode.game === 'ba'));
  assert.ok(episodes.every((episode) => episode.nodes.length === 0));
  assert.ok(episodes.every((episode) => episode.renderer.payload === null));
  assert.ok(
    episodes.every(
      (episode) =>
        episode.title &&
        episode.story &&
        episode.content.count > 0 &&
        episode.assets.length > 0,
    ),
  );
  assert.ok(
    episodes.every(
      (episode) =>
        !Object.hasOwn(episode, 'source') &&
        !Object.hasOwn(episode, 'characters') &&
        !Object.hasOwn(episode, 'dialogue'),
    ),
  );
});
