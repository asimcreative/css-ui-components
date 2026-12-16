// Dropdown: progressive enhancement for <details class="ui-dropdown">.
// Escape closes and returns focus to the toggle, an outside click closes,
// and opening one dropdown closes the others.
(() => {
  const openDropdowns = () => document.querySelectorAll('.ui-dropdown[open]');

  document.addEventListener('click', (event) => {
    openDropdowns().forEach((dropdown) => {
      if (!dropdown.contains(event.target)) dropdown.open = false;
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const dropdown = event.target.closest?.('.ui-dropdown[open]');
    if (!dropdown) return;
    dropdown.open = false;
    dropdown.querySelector('summary').focus();
  });

  document.addEventListener(
    'toggle',
    (event) => {
      const opened = event.target;
      if (!opened.matches?.('.ui-dropdown') || !opened.open) return;
      openDropdowns().forEach((dropdown) => {
        if (dropdown !== opened) dropdown.open = false;
      });
    },
    true,
  );
})();
