// Tooltip: Escape hides an open tooltip without moving focus (WCAG 1.4.13).
// It comes back the next time the trigger is hovered or focused.
(() => {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll('.ui-tooltip:hover, .ui-tooltip:focus-within').forEach((tooltip) => {
      tooltip.classList.add('is-dismissed');
    });
  });

  document.addEventListener('focusout', (event) => {
    event.target.closest?.('.ui-tooltip')?.classList.remove('is-dismissed');
  });

  document.addEventListener('mouseout', (event) => {
    const tooltip = event.target.closest?.('.ui-tooltip');
    if (tooltip && !tooltip.contains(event.relatedTarget)) tooltip.classList.remove('is-dismissed');
  });
})();
