// Alerts: any button with data-ui-dismiss removes its .ui-alert and moves
// focus to the next sensible place so keyboard users are not left stranded.
document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-ui-dismiss]');
  if (!button) return;
  const alert = button.closest('.ui-alert');
  if (!alert) return;
  const next = alert.nextElementSibling || alert.previousElementSibling || alert.parentElement;
  alert.remove();
  if (next) {
    if (!next.matches('a, button, input, select, textarea, [tabindex]')) next.setAttribute('tabindex', '-1');
    next.focus({ preventScroll: true });
  }
});
