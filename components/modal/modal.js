// Modal: a button with data-ui-modal-open="<dialog id>" opens that dialog.
// Focus returns to the button on close, and a click on the backdrop closes it.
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

  // Clicks on the ::backdrop land on the <dialog> element itself.
  const dialog = event.target;
  if (dialog instanceof HTMLDialogElement && dialog.classList.contains('ui-modal') && dialog.open) {
    const box = dialog.getBoundingClientRect();
    const outside =
      event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
    if (outside) dialog.close('cancel');
  }
});
