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
