// Navbar: wires the menu button. Escape closes the open menu and
// returns focus to the button. The class is-enhanced tells the CSS that
// the button works, so the collapsed state is only used with script on.
document.querySelectorAll('[data-ui-navbar]').forEach((navbar) => {
  const toggle = navbar.querySelector('.ui-navbar__toggle');
  if (!toggle) return;
  navbar.classList.add('is-enhanced');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('.ui-sr-only').textContent = open ? 'Close menu' : 'Menu';
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

  navbar.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
});
