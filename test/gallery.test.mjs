import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { manifest, componentFiles, read, exists, parseElements, decodeEntities, externalResourceUrls } from './helpers.mjs';
import { buildGallery } from '../scripts/build.mjs';

const page = read('index.html');
const elements = parseElements(page);
const pagesUrl = 'https://asimcreative.github.io/css-ui-components/';

const meta = (key) =>
  elements.find((element) => element.tag === 'meta' && (element.attrs.name === key || element.attrs.property === key))?.attrs
    .content;

describe('gallery page', () => {
  test('matches a fresh build', async () => {
    assert.equal(page, await buildGallery(), 'index.html is stale: run npm run build');
  });

  test('has SEO and social metadata', () => {
    const title = page.match(/<title>([^<]+)<\/title>/)?.[1] || '';
    assert.ok(title.length >= 20 && title.length <= 70, `title length ${title.length}`);
    const description = meta('description') || '';
    assert.ok(description.length >= 70 && description.length <= 170, `description length ${description.length}`);
    const canonical = elements.find((element) => element.tag === 'link' && element.attrs.rel === 'canonical');
    assert.equal(canonical?.attrs.href, pagesUrl);
    assert.equal(meta('og:url'), pagesUrl);
    for (const key of ['og:title', 'og:description', 'og:type', 'twitter:card']) assert.ok(meta(key), `missing ${key}`);
    assert.match(page, /<html lang="en">/);
    assert.ok(meta('viewport'), 'missing viewport meta');
  });

  test('has one h1 and an h2 for every component', () => {
    assert.equal((page.match(/<h1\b/g) || []).length, 1);
    for (const item of manifest) {
      assert.match(page, new RegExp(`<h2 class="g-item__title" id="c-${item.slug}-title">`), `${item.slug} heading`);
    }
  });

  test('credits the author in the footer', () => {
    assert.match(page, /Built by <a href="https:\/\/www\.asimsaleem\.dev">Muhammad Asim Saleem<\/a>/);
  });

  test('loads only local files through relative paths', () => {
    assert.deepEqual(externalResourceUrls(page), []);
    for (const element of elements) {
      const path = element.tag === 'script' ? element.attrs.src : element.tag === 'link' && element.attrs.rel !== 'canonical' ? element.attrs.href : null;
      if (!path) continue;
      assert.ok(!path.startsWith('/'), `${path} should be relative for GitHub Pages`);
      assert.ok(exists(path), `${path} does not exist`);
    }
  });

  test('ids are unique across all components together', () => {
    const ids = elements.map((element) => element.attrs.id).filter(Boolean);
    const seen = new Set();
    for (const id of ids) {
      assert.ok(!seen.has(id), `duplicate id "${id}" on the gallery page`);
      seen.add(id);
    }
  });

  test('every copy button points at code that matches the source files', () => {
    const buttons = elements.filter((element) => element.attrs['data-copy']);
    for (const item of manifest) {
      const files = componentFiles(item.slug);
      for (const kind of ['html', 'css', 'js']) {
        const id = `src-${item.slug}-${kind}`;
        const hasButton = buttons.some((button) => button.attrs['data-copy'] === id);
        if (kind === 'js' && !files.js) {
          assert.ok(!hasButton, `${item.slug} has a Copy JS button but no JS file`);
          continue;
        }
        assert.ok(hasButton, `${item.slug}: missing Copy ${kind.toUpperCase()} button`);
        const code = page.match(new RegExp(`<code id="${id}">([\\s\\S]*?)</code>`))?.[1];
        assert.equal(decodeEntities(code ?? ''), files[kind].trimEnd(), `${id} differs from the file`);
      }
    }
    const tokens = page.match(/<code id="src-tokens">([\s\S]*?)<\/code>/)?.[1];
    assert.equal(decodeEntities(tokens ?? ''), read('tokens.css').trimEnd(), 'tokens.css copy differs');
  });

  test('copy buttons name the component for screen readers', () => {
    for (const button of elements.filter((element) => element.tag === 'button' && element.attrs['data-copy'])) {
      if (button.attrs['data-copy'] === 'src-tokens') continue;
      assert.match(button.inner, /ui-sr-only"> for /, `copy button ${button.attrs['data-copy']} lacks context`);
    }
  });
});
