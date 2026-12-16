// Gallery behaviour: theme toggle, copy buttons, filter and table of contents highlight.
(() => {
  const root = document.documentElement;
  const status = document.querySelector('[data-copy-status]');

  /* Theme toggle ------------------------------------------------------- */
  const themeButton = document.querySelector('[data-theme-toggle]');
  const themeLabel = document.querySelector('[data-theme-label]');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const currentTheme = () => root.dataset.theme || (systemDark.matches ? 'dark' : 'light');

  const syncThemeButton = () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    themeLabel.textContent = next === 'dark' ? 'Dark theme' : 'Light theme';
    themeButton.setAttribute('aria-label', `Switch to ${next} theme`);
  };

  themeButton.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('ui-gallery-theme', next);
    } catch (error) {
      /* storage blocked: the choice lasts for this visit only */
    }
    syncThemeButton();
  });
  systemDark.addEventListener('change', syncThemeButton);
  syncThemeButton();

  /* Copy buttons ------------------------------------------------------- */
  const announce = (message) => {
    status.textContent = '';
    window.setTimeout(() => {
      status.textContent = message;
    }, 50);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) throw new Error('copy command refused');
  };

  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const source = document.getElementById(button.dataset.copy);
    if (!source) return;
    const label = button.textContent.trim().replace(/^Copy /, '');
    try {
      await copyText(source.textContent);
      button.dataset.copied = '';
      announce(`${label} copied to the clipboard`);
      window.setTimeout(() => delete button.dataset.copied, 1600);
    } catch (error) {
      announce('Copy failed. Open "View source" and select the code instead.');
    }
  });

  /* Filter ------------------------------------------------------------- */
  const filter = document.querySelector('[data-filter]');
  const count = document.querySelector('[data-filter-count]');
  const empty = document.querySelector('[data-filter-empty]');
  const items = [...document.querySelectorAll('.g-item')];
  const tocLinks = [...document.querySelectorAll('.g-toc a')];

  filter.addEventListener('input', () => {
    const words = filter.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const item of items) {
      const match = words.every((word) => item.dataset.search.includes(word));
      item.hidden = !match;
      if (match) shown += 1;
    }
    for (const link of tocLinks) {
      link.parentElement.hidden = document.querySelector(link.hash).hidden;
    }
    for (const group of document.querySelectorAll('.g-toc > ul > li')) {
      group.hidden = !group.querySelector('li:not([hidden])');
    }
    empty.hidden = shown > 0;
    count.textContent = shown === items.length ? `Showing all ${items.length}` : `Showing ${shown} of ${items.length}`;
  });

  /* Highlight the section in view -------------------------------------- */
  if ('IntersectionObserver' in window) {
    const byId = new Map(tocLinks.map((link) => [link.hash.slice(1), link]));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          tocLinks.forEach((link) => link.removeAttribute('aria-current'));
          byId.get(entry.target.id)?.setAttribute('aria-current', 'true');
        }
      },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    items.forEach((item) => observer.observe(item));
  }
})();
