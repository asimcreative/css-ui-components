// Modal: a button with data-ui-modal-open="<dialog id>" opens that dialog.
// Focus returns to the button on close, and a click on the backdrop closes it.
(() => {
  // Clicks on the ::backdrop land on the <dialog> element itself.
  const onBackdrop = (event) => {
    const dialog = event.target;
    if (!(dialog instanceof HTMLDialogElement) || !dialog.classList.contains('ui-modal') || !dialog.open) return false;
    const box = dialog.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  };

  // Selecting text in a field and letting go outside the box also ends in a
  // click on the dialog, so the press has to start on the backdrop too.
  let pressedBackdrop = false;
  document.addEventListener('pointerdown', (event) => {
    pressedBackdrop = onBackdrop(event);
  });

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-ui-modal-open]');
    if (opener) {
      const dialog = document.getElementById(opener.dataset.uiModalOpen);
      if (dialog && typeof dialog.showModal === 'function') {
        dialog.showModal();
        dialog.addEventListener('close', () => opener.focus(), { once: true });
      }
      return;
    }

    if (pressedBackdrop && onBackdrop(event)) event.target.close('cancel');
  });
})();
