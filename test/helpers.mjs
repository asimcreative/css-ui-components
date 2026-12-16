// Small helpers shared by the tests. No dependencies: the markup in this
// repository is hand-written and regular, so a light tag scanner is enough.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const root = fileURLToPath(new URL('..', import.meta.url));
export const read = (path) => readFileSync(join(root, path), 'utf8').replace(/\r\n/g, '\n');
export const exists = (path) => existsSync(join(root, path));
export const list = (path) => readdirSync(join(root, path), { withFileTypes: true });

export const manifest = JSON.parse(read('components.json'));

export function componentFiles(slug) {
  const base = `components/${slug}/${slug}`;
  return {
    html: read(`${base}.html`),
    css: read(`${base}.css`),
    js: exists(`${base}.js`) ? read(`${base}.js`) : null,
  };
}

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// Inside SVG every element may self-close; treat these as leaf shapes.
const SVG_LEAVES = new Set(['path', 'circle', 'rect', 'ellipse', 'line', 'polyline', 'polygon', 'use', 'stop']);

export function parseAttributes(source) {
  const attrs = {};
  for (const match of source.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? match[4] ?? '';
  }
  return attrs;
}

/**
 * Returns every element with its attributes, its inner text (tags stripped)
 * and whether any ancestor (or itself) is aria-hidden="true".
 */
export function parseElements(html) {
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script[\s\S]*?<\/script>/gi, '<script></script>');
  const elements = [];
  const stack = [];
  for (const match of clean.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)) {
    const [whole, closing, rawTag, rawAttrs] = match;
    const tag = rawTag.toLowerCase();
    if (closing) {
      const index = stack.map((entry) => entry.tag).lastIndexOf(tag);
      if (index === -1) continue;
      for (const entry of stack.splice(index)) {
        if (entry.tag === tag || !entry.closed) {
          entry.element.inner = clean.slice(entry.start, match.index);
        }
      }
      continue;
    }
    const attrs = parseAttributes(rawAttrs.replace(/\/\s*$/, ''));
    const parent = stack.at(-1);
    const element = {
      tag,
      attrs,
      inner: '',
      hidden: attrs['aria-hidden'] === 'true' || Boolean(parent && parent.element.hidden),
      ancestors: stack.map((entry) => entry.element),
    };
    elements.push(element);
    const selfClosing = /\/\s*$/.test(rawAttrs) || VOID.has(tag) || (SVG_LEAVES.has(tag) && /\/\s*$/.test(rawAttrs));
    if (!selfClosing) stack.push({ tag, element, start: match.index + whole.length });
  }
  return elements;
}

export const textOf = (html) =>
  html
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, 'x')
    .replace(/\s+/g, ' ')
    .trim();

export const decodeEntities = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');

/** URLs a browser would fetch on its own when the HTML is loaded. */
export function externalResourceUrls(html) {
  const found = [];
  for (const element of parseElements(html)) {
    const { tag, attrs } = element;
    const candidates = [];
    if (['img', 'script', 'iframe', 'source', 'audio', 'video', 'embed', 'track', 'input'].includes(tag)) candidates.push(attrs.src);
    if (tag === 'link' && attrs.rel !== 'canonical') candidates.push(attrs.href);
    if (tag === 'use' || tag === 'image') candidates.push(attrs.href, attrs['xlink:href']);
    if (tag === 'object') candidates.push(attrs.data);
    if (tag === 'form') candidates.push(attrs.action);
    if (attrs.srcset) candidates.push(attrs.srcset);
    if (attrs.poster) candidates.push(attrs.poster);
    if (attrs.style && /url\(/i.test(attrs.style)) candidates.push(attrs.style);
    for (const value of candidates) {
      if (value && /(https?:)?\/\//i.test(value)) found.push(`<${tag}> ${value}`);
    }
  }
  return found;
}
