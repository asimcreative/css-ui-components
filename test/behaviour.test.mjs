// Runs component scripts against small stand-ins for the DOM objects they use.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { componentFiles } from './helpers.mjs';

describe('modal', () => {
  class HTMLDialogElement {
    open = true;
    classList = { contains: (name) => name === 'ui-modal' };
    closest = () => null;
    getBoundingClientRect = () => ({ left: 100, right: 300, top: 100, bottom: 300 });
    close = () => {
      this.open = false;
    };
  }

  const setup = () => {
    const listeners = {};
    const document = { addEventListener: (type, listener) => (listeners[type] = listener) };
    vm.runInNewContext(componentFiles('modal').js, { document, HTMLDialogElement });
    const dialog = new HTMLDialogElement();
    const fire = (type, target, clientX, clientY) => listeners[type]?.({ target, clientX, clientY });
    return { dialog, fire };
  };

  test('closes when the backdrop is pressed and released', () => {
    const { dialog, fire } = setup();
    fire('pointerdown', dialog, 10, 10);
    fire('click', dialog, 10, 10);
    assert.equal(dialog.open, false);
  });

  test('stays open when a drag starts inside and ends on the backdrop', () => {
    const { dialog, fire } = setup();
    fire('pointerdown', { closest: () => null }, 200, 200);
    fire('click', dialog, 10, 200);
    assert.equal(dialog.open, true);
  });
});

describe('range slider', () => {
  const fillFor = ({ min, max, value }) => {
    const props = {};
    const input = {
      min,
      max,
      value,
      style: { setProperty: (name, val) => (props[name] = val) },
      addEventListener() {},
    };
    const range = { querySelector: (selector) => (selector.startsWith('input') ? input : null) };
    const document = { querySelectorAll: () => [range] };
    vm.runInNewContext(componentFiles('range-slider').js, { document });
    return props['--_fill'];
  };

  test('fills in proportion to the value', () => {
    assert.equal(fillFor({ min: '0', max: '200', value: '50' }), '25%');
  });

  test('never writes NaN when min and max are equal', () => {
    assert.equal(fillFor({ min: '5', max: '5', value: '5' }), '0%');
  });
});

describe('toast', () => {
  class FakeElement {
    listeners = {};
    classes = new Set();
    children = [];
    dataset = {};
    removed = false;
    style = { setProperty() {} };
    classList = { add: (name) => this.classes.add(name), contains: (name) => this.classes.has(name) };
    setAttribute() {}
    append(...nodes) {
      this.children.push(...nodes);
    }
    addEventListener(type, listener) {
      (this.listeners[type] ??= []).push(listener);
    }
    remove() {
      this.removed = true;
    }
  }

  const showToast = () => {
    const window = { matchMedia: () => ({ matches: false }) };
    const document = {
      body: new FakeElement(),
      addEventListener() {},
      querySelector: () => null,
      createElement: () => new FakeElement(),
      createElementNS: () => new FakeElement(),
    };
    vm.runInNewContext(componentFiles('toast').js, { window, document });
    return window.uiToast({ title: 'Saved' });
  };

  // Dispatches animationend on a child of the toast (or the toast) and lets it bubble.
  const endAnimation = (toast, target) => {
    if (target !== toast) target.listeners.animationend.forEach((listener) => listener({ target }));
    (toast.listeners.animationend ?? []).forEach((listener) => listener({ target }));
  };

  test('plays the leaving animation when the time is up', () => {
    const toast = showToast();
    const timer = toast.children.at(-1);
    endAnimation(toast, timer);
    assert.ok(toast.classes.has('is-leaving'));
    assert.equal(toast.removed, false, 'removed before the leaving animation ran');
    endAnimation(toast, toast);
    assert.equal(toast.removed, true);
  });
});
