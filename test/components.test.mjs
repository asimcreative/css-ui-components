import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  manifest,
  componentFiles,
  list,
  read,
  parseElements,
  textOf,
  externalResourceUrls,
} from './helpers.mjs';

const tokens = read('tokens.css');
const definedTokens = new Set([...tokens.matchAll(/(--ui-[a-z0-9-]+)\s*:/g)].map((match) => match[1]));
const tokenClasses = new Set([...tokens.matchAll(/\.(ui-[a-z0-9_-]+)/g)].map((match) => match[1]));

describe('manifest', () => {
  test('lists about thirty components with unique slugs', () => {
    const slugs = manifest.map((item) => item.slug);
    assert.ok(manifest.length >= 28, `expected around 30 components, found ${manifest.length}`);
    assert.equal(new Set(slugs).size, slugs.length, 'duplicate slug in components.json');
  });

  test('every entry has a name, category and description', () => {
    for (const item of manifest) {
      assert.match(item.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad slug "${item.slug}"`);
      for (const key of ['name', 'category', 'description']) {
        assert.ok(item[key] && item[key].trim(), `${item.slug}: missing ${key}`);
      }
      assert.ok(item.description.length <= 160, `${item.slug}: description is longer than 160 characters`);
    }
  });

  test('every component folder is listed and holds only its own files', () => {
    const folders = list('components').filter((entry) => entry.isDirectory()).map((entry) => entry.name);
    const slugs = manifest.map((item) => item.slug);
    assert.deepEqual([...folders].sort(), [...slugs].sort(), 'components/ and components.json disagree');
    for (const slug of slugs) {
      const files = list(`components/${slug}`).map((entry) => entry.name);
      assert.ok(files.includes(`${slug}.html`), `${slug}: missing ${slug}.html`);
      assert.ok(files.includes(`${slug}.css`), `${slug}: missing ${slug}.css`);
      const allowed = new Set([`${slug}.html`, `${slug}.css`, `${slug}.js`]);
      for (const file of files) assert.ok(allowed.has(file), `${slug}: unexpected file ${file}`);
    }
  });
});

describe('tokens.css', () => {
  test('supports light, dark and forced themes', () => {
    assert.match(tokens, /color-scheme:\s*light dark/);
    assert.match(tokens, /light-dark\(/);
    assert.match(tokens, /\[data-theme="dark"\]/);
    assert.match(tokens, /\[data-theme="light"\]/);
  });

  test('zeroes motion durations for reduced motion', () => {
    assert.match(tokens, /prefers-reduced-motion:\s*reduce[\s\S]*--ui-duration:\s*0s/);
  });
});

for (const item of manifest) {
  describe(`component: ${item.slug}`, () => {
    const { html, css, js } = componentFiles(item.slug);
    const elements = parseElements(html);
    const ids = elements.map((element) => element.attrs.id).filter(Boolean);
    const idSet = new Set(ids);

    test('has markup and styles', () => {
      assert.ok(textOf(html).length > 0 || elements.length > 3, 'HTML file is empty');
      assert.match(css, /\.ui-[a-z]/, 'CSS file defines no .ui- classes');
      assert.ok(!/<(html|head|body)\b/i.test(html), 'HTML should be a snippet, not a full document');
    });

    test('makes no external requests', () => {
      assert.deepEqual(externalResourceUrls(html), [], 'HTML loads a remote resource');
      assert.ok(!/@import/i.test(css), 'CSS uses @import');
      assert.ok(!/url\(\s*['"]?(https?:)?\/\//i.test(css), 'CSS loads a remote url()');
      if (js) {
        assert.ok(!/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|import\s*\(/.test(js), 'JS makes network calls');
        const urls = [...js.matchAll(/https?:\/\/[^\s'"`]+/g)].map((match) => match[0]);
        assert.deepEqual(urls.filter((url) => url !== 'http://www.w3.org/2000/svg'), [], 'JS contains a URL');
      }
    });

    test('ids are unique, prefixed and every reference resolves', () => {
      assert.equal(idSet.size, ids.length, `duplicate id in ${item.slug}.html`);
      for (const id of ids) assert.match(id, /^ui-/, `id "${id}" should start with ui- to avoid clashes`);
      for (const element of elements) {
        for (const attr of ['for', 'aria-controls', 'aria-describedby', 'aria-labelledby', 'data-ui-modal-open']) {
          const value = element.attrs[attr];
          if (!value) continue;
          for (const ref of value.split(/\s+/)) assert.ok(idSet.has(ref), `${attr}="${ref}" points to a missing id`);
        }
      }
    });

    test('images and icons have text alternatives or are hidden', () => {
      for (const element of elements) {
        if (element.tag === 'img') assert.ok('alt' in element.attrs, 'img without alt');
        if (element.tag === 'svg' && !element.hidden) {
          const named = element.attrs.role === 'img' && (element.attrs['aria-label'] || element.attrs['aria-labelledby']);
          assert.ok(named, 'visible <svg> needs aria-hidden="true" or role="img" with a label');
        }
      }
    });

    test('buttons and links have an accessible name', () => {
      for (const element of elements) {
        if (!['button', 'a', 'summary'].includes(element.tag) || element.hidden) continue;
        const name = element.attrs['aria-label'] || element.attrs['aria-labelledby'] || textOf(element.inner);
        assert.ok(name, `<${element.tag} class="${element.attrs.class || ''}"> has no accessible name`);
        if (element.tag === 'button') assert.ok(element.attrs.type, 'button without an explicit type');
      }
    });

    test('form controls are labelled', () => {
      for (const element of elements) {
        if (!['input', 'select', 'textarea', 'progress', 'meter'].includes(element.tag)) continue;
        if (['hidden', 'submit', 'reset', 'button'].includes(element.attrs.type)) continue;
        const byFor = element.attrs.id && elements.some((other) => other.tag === 'label' && other.attrs.for === element.attrs.id);
        const wrapped = element.ancestors.some((ancestor) => ancestor.tag === 'label');
        const aria = element.attrs['aria-label'] || element.attrs['aria-labelledby'];
        assert.ok(byFor || wrapped || aria, `<${element.tag} id="${element.attrs.id || ''}"> has no label`);
      }
    });

    test('focusable controls are not hidden from assistive tech', () => {
      for (const element of elements) {
        const focusable = ['a', 'button', 'input', 'select', 'textarea', 'summary'].includes(element.tag);
        assert.ok(!(focusable && element.hidden), `<${element.tag}> is focusable inside aria-hidden`);
      }
    });

    test('every ui- class in the markup is styled', () => {
      const used = new Set(
        elements.flatMap((element) => (element.attrs.class || '').split(/\s+/)).filter((name) => name.startsWith('ui-')),
      );
      for (const name of used) {
        const styled = css.includes(`.${name}`) || tokenClasses.has(name) || (js && js.includes(name));
        assert.ok(styled, `class "${name}" is used in HTML but not defined in ${item.slug}.css`);
      }
    });

    test('uses only design tokens that exist', () => {
      const local = new Set([...css.matchAll(/(--[a-z0-9_-]+)\s*:/gi)].map((match) => match[1]));
      for (const match of css.matchAll(/var\(\s*(--ui-[a-z0-9-]+)\s*(,)?/g)) {
        const [, name, hasFallback] = match;
        assert.ok(definedTokens.has(name) || local.has(name) || hasFallback, `unknown token ${name}`);
      }
    });

    test('respects reduced motion', () => {
      if (/@keyframes|animation\s*:/.test(css)) {
        assert.match(css, /prefers-reduced-motion/, 'animations need a prefers-reduced-motion rule');
      }
      for (const match of css.matchAll(/transition:\s*([^;]+);/g)) {
        assert.match(match[1], /var\(--ui-duration/, `transition "${match[1]}" should use the motion tokens`);
      }
    });

    test('focus is visible for interactive parts', () => {
      const interactive = elements.some((element) => ['a', 'button', 'input', 'select', 'textarea', 'summary'].includes(element.tag));
      if (interactive) assert.match(css, /:focus(-visible|-within)?/, 'no focus style in the stylesheet');
    });
  });
}
