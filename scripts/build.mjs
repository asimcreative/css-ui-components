#!/usr/bin/env node
// Builds the gallery (index.html at the repository root) from:
//   components.json                 order, names, categories and descriptions
//   components/<slug>/<slug>.html   markup shown live and offered for copying
//   components/<slug>/<slug>.css    styles
//   components/<slug>/<slug>.js     optional behaviour
//   gallery/template.html           page shell
//
// Edit the sources, then run:  npm run build
// CI style check (exit code 1 when index.html is out of date):  node scripts/build.mjs --check

import { readFile, writeFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const checkOnly = process.argv.includes('--check');

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const indent = (text, spaces) => {
  const pad = ' '.repeat(spaces);
  return text
    .split('\n')
    .map((line) => (line.trim() ? pad + line : ''))
    .join('\n');
};

// Code samples are swapped for placeholders while the page is assembled, so the
// re-indenting below never changes what ends up inside <pre>.
const samples = [];
const sample = (source) => {
  samples.push(escapeHtml(source));
  return `\u0000${samples.length - 1}\u0000`;
};
const restoreSamples = (text) => text.replace(/\u0000(\d+)\u0000/g, (_, index) => samples[Number(index)]);

const read = async (path) => (await readFile(join(root, path), 'utf8')).replace(/\r\n/g, '\n');

export async function loadComponents() {
  const manifest = JSON.parse(await read('components.json'));
  const items = [];
  for (const entry of manifest) {
    const base = `components/${entry.slug}/${entry.slug}`;
    if (!existsSync(join(root, `${base}.html`)) || !existsSync(join(root, `${base}.css`))) {
      throw new Error(`${entry.slug}: expected ${base}.html and ${base}.css`);
    }
    const item = {
      ...entry,
      html: (await read(`${base}.html`)).trimEnd(),
      css: (await read(`${base}.css`)).trimEnd(),
      js: existsSync(join(root, `${base}.js`)) ? (await read(`${base}.js`)).trimEnd() : null,
      paths: { html: `${base}.html`, css: `${base}.css`, js: `${base}.js` },
    };
    items.push(item);
  }
  return items;
}

function codeBlock(id, label, path, source) {
  return [
    `<figure class="g-code__file">`,
    `  <figcaption>${label} <span>${path}</span></figcaption>`,
    `  <pre tabindex="0"><code id="${id}">${sample(source)}</code></pre>`,
    `</figure>`,
  ].join('\n');
}

function renderItem(item) {
  const id = `c-${item.slug}`;
  const copy = (kind, label) =>
    `<button type="button" class="g-copy" data-copy="src-${item.slug}-${kind}">${label}<span class="ui-sr-only"> for ${escapeHtml(item.name)}</span></button>`;

  const buttons = [copy('html', 'Copy HTML'), copy('css', 'Copy CSS')];
  if (item.js) buttons.push(copy('js', 'Copy JS'));

  const files = [codeBlock(`src-${item.slug}-html`, 'HTML', item.paths.html, item.html)];
  files.push(codeBlock(`src-${item.slug}-css`, 'CSS', item.paths.css, item.css));
  if (item.js) files.push(codeBlock(`src-${item.slug}-js`, 'JS', item.paths.js, item.js));

  const keywords = [item.name, item.category, item.slug.replace(/-/g, ' '), item.description]
    .join(' ')
    .toLowerCase();

  return `<section class="g-item" id="${id}" aria-labelledby="${id}-title" data-search="${escapeHtml(keywords)}">
  <header class="g-item__head">
    <div class="g-item__text">
      <p class="g-item__meta">${escapeHtml(item.category)}${item.js ? ' <span class="g-tag">tiny JS</span>' : ' <span class="g-tag g-tag--css">CSS only</span>'}</p>
      <h2 class="g-item__title" id="${id}-title"><a href="#${id}">${escapeHtml(item.name)}</a></h2>
      <p class="g-item__desc">${escapeHtml(item.description)}</p>
    </div>
    <div class="g-item__actions">
${indent(buttons.join('\n'), 6)}
    </div>
  </header>
  <div class="g-preview${item.resizable ? ' g-preview--resizable' : ''}">
    <div class="g-preview__stage">
${indent(item.html, 6)}
    </div>
  </div>
  <details class="g-code">
    <summary>View source</summary>
    <div class="g-code__files">
${indent(files.join('\n'), 6)}
    </div>
  </details>
</section>`;
}

function renderToc(items) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.category)) groups.set(item.category, []);
    groups.get(item.category).push(item);
  }
  return [...groups]
    .map(
      ([category, list]) => `<li>
  <span class="g-toc__group">${escapeHtml(category)}</span>
  <ul>
${list.map((item) => `    <li><a href="#c-${item.slug}">${escapeHtml(item.name)}</a></li>`).join('\n')}
  </ul>
</li>`,
    )
    .join('\n');
}

export async function buildGallery() {
  samples.length = 0;
  const items = await loadComponents();
  const template = await read('gallery/template.html');
  const tokens = (await read('tokens.css')).trimEnd();

  const styles = items.map((item) => `<link rel="stylesheet" href="${item.paths.css}">`).join('\n');
  const scripts = items
    .filter((item) => item.js)
    .map((item) => `<script src="${item.paths.js}" defer></script>`)
    .join('\n');

  const fill = (text, key, value, spaces = 0) => {
    const marker = `{{${key}}}`;
    if (!text.includes(marker)) throw new Error(`gallery/template.html is missing ${marker}`);
    // Re-indent multi-line values to match the marker's column.
    return text.replace(new RegExp(`^([ \\t]*)${marker.replace(/[{}]/g, '\\$&')}`, 'm'), (_, pad) =>
      indent(value, pad.length || spaces),
    ).replaceAll(marker, value);
  };

  let page = template;
  page = fill(page, 'styles', styles);
  page = fill(page, 'scripts', scripts);
  page = fill(page, 'toc', renderToc(items));
  page = fill(page, 'items', items.map(renderItem).join('\n\n'));
  page = fill(page, 'tokens', sample(tokens));
  page = page.replaceAll('{{count}}', String(items.length));
  return restoreSamples(page.replace(/[ \t]+$/gm, ''));
}

async function main() {
  const html = await buildGallery();
  const target = join(root, 'index.html');
  if (checkOnly) {
    const current = existsSync(target) ? (await readFile(target, 'utf8')).replace(/\r\n/g, '\n') : '';
    if (current !== html) {
      console.error('index.html is out of date. Run: npm run build');
      process.exit(1);
    }
    console.log('index.html is up to date.');
    return;
  }
  await writeFile(target, html);
  const folders = (await readdir(join(root, 'components'), { withFileTypes: true })).filter((d) => d.isDirectory());
  console.log(`Built index.html with ${folders.length} components.`);
}

const invokedDirectly =
  process.argv[1] && resolve(fileURLToPath(import.meta.url)).toLowerCase() === resolve(process.argv[1]).toLowerCase();

if (invokedDirectly) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
