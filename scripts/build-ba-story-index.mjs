import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

const root = fileURLToPath(new URL('../', import.meta.url));
const catalogPath = path.join(root, 'src/downloads/ba/catalog.json');
const libraryPath = path.join(root, 'scripts/ba-library.json');
const recipeDirectory = path.join(root, 'src/downloads/ba/recipes');
const outputPath = path.join(root, 'src/generated/ba-stories.json');

const metadataFields = [
  'id',
  'game',
  'story',
  'title',
  'description',
  'category',
  'eventType',
  'order',
  'date',
  'minutes',
  'availability',
  'capabilities',
  'origin',
  'textLocales',
  'completionLabel',
  'collectionId',
  'collectionNotice',
  'chapter',
  'placement',
  'readingMode',
  'nextEpisodeId',
  'entryNodeId',
  'sourceUrl',
  'content',
  'renderer',
  'assets',
  'titleLocales',
  'collectionLocales',
  'titleAliases',
  'collectionAliases',
];

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

export function buildBaStoryIndex() {
  const catalog = readJson(catalogPath);
  const library = readJson(libraryPath);
  const expectedGroups = new Map(library.map((entry) => [entry.group, entry]));

  if (catalog.length !== expectedGroups.size)
    throw new Error(
      `BA recipe catalog has ${catalog.length} entries for ${expectedGroups.size} library chapters.`,
    );

  const episodes = catalog.map((descriptor) => {
    const definition = expectedGroups.get(descriptor.group);
    if (!definition)
      throw new Error(
        `BA recipe references unknown group ${descriptor.group}.`,
      );
    expectedGroups.delete(descriptor.group);

    const packed = fs.readFileSync(
      path.join(recipeDirectory, descriptor.recipe),
    );
    const digest = createHash('sha256').update(packed).digest('hex');
    if (packed.length !== descriptor.bytes || digest !== descriptor.sha256)
      throw new Error(`BA recipe failed integrity check: ${descriptor.recipe}`);

    const recipe =
      descriptor.group === 11000
        ? readJson(path.join(root, 'src/downloads/ba/recipe.json'))
        : JSON.parse(gunzipSync(packed).toString('utf8'));
    const episode = recipe.episode;
    if (
      recipe.version !== (descriptor.group === 11000 ? 1 : 2) ||
      recipe.group !== descriptor.group ||
      episode?.id !== descriptor.id ||
      episode.collectionId !== definition.collectionId
    )
      throw new Error(`BA recipe metadata mismatch: ${descriptor.recipe}`);
    if (!Array.isArray(episode.nodes) || episode.nodes.length !== 0)
      throw new Error(
        `BA recipe contains story nodes; refusing to publish its index: ${descriptor.recipe}`,
      );
    if (
      !episode.content ||
      !Array.isArray(episode.assets) ||
      !episode.renderer ||
      episode.renderer.payload !== null
    )
      throw new Error(
        `BA recipe is missing safe episode metadata: ${descriptor.recipe}`,
      );

    const metadata = Object.fromEntries(
      metadataFields
        .filter((field) => field in episode)
        .map((field) => [field, episode[field]]),
    );
    metadata.nodes = [];
    metadata.renderer = { id: episode.renderer.id, payload: null };
    return metadata;
  });

  if (expectedGroups.size)
    throw new Error(
      `BA recipe catalog is missing library chapters: ${[...expectedGroups.keys()].join(', ')}`,
    );

  return episodes;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const episodes = buildBaStoryIndex();
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, `${JSON.stringify(episodes)}\n`);
  console.log(
    `Generated metadata-only BA story index (${episodes.length} chapters).`,
  );
}
