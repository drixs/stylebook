import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { categories, sites } from '../dist/sites.js';

test('all six folders have valid references and stable unique IDs', () => {
  assert.deepEqual(categories.map(c => c.title), ['Websites', 'Fonts', 'Icons', 'Collections', 'Tools', 'Prompts']);
  assert.equal(new Set(sites.map(s => s.id)).size, sites.length);
  for (const site of sites) {
    assert.ok(site.title && site.monogram && site.categories.length);
    assert.ok(site.categories.every(id => categories.some(c => c.id === id)));
  }
  for (const category of categories) assert.ok(sites.some(s => s.categories.includes(category.id)));
});

test('URLs contain no embedded credentials, authentication parameters, or duplicate resources', () => {
  const canonical = new Set();
  for (const site of sites) {
    const url = new URL(site.url);
    assert.ok(['https:', 'http:'].includes(url.protocol));
    assert.equal(url.username + url.password, '');
    for (const key of url.searchParams.keys()) assert.doesNotMatch(key, /token|secret|password|signature|api.?key|session|auth|fbclid/i);
    url.hostname = url.hostname.replace(/^www\./, '');
    url.searchParams.delete('ref');
    url.pathname = url.pathname.replace(/\/$/, '');
    const key = url.toString();
    assert.ok(!canonical.has(key), `Duplicate resource: ${site.title}`);
    canonical.add(key);
  }
});

test('explicit tools are present and Brave folder memberships survive URL deduplication', () => {
  for (const url of ['https://transitions.dev/', 'https://libraries.dev/', 'https://bencho.dev/']) {
    assert.ok(sites.some(s => s.url === url && s.categories.includes('tools')));
  }
  const shopify = sites.find(s => s.id === 'shopify-design');
  assert.deepEqual(shopify.categories, ['websites']);
  assert.ok(sites.every(s => !s.categories.includes('inspo')));
  assert.equal(sites.filter(s => s.categories.includes('websites')).length, 25);
  assert.ok(sites.some(s => s.url === 'https://bencho.dev/blocks/command' && s.categories.includes('tools')));
});

test('local previews, favicons, and the prompt point to existing assets', async () => {
  for (const site of sites) {
    for (const field of ['favicon', 'snapshot', 'content']) {
      if (site[field]) await access(new URL('../dist/' + site[field], import.meta.url));
    }
  }
  const prompt = sites.find(s => s.kind === 'prompt');
  assert.ok(prompt.categories.includes('prompts'));
  assert.equal(new URL(prompt.url).search, '');
  const text = await readFile(new URL('../dist/' + prompt.content, import.meta.url), 'utf8');
  assert.match(text, /15 AI design tells/);
});
