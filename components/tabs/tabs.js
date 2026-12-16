// Tabs: ARIA tabs pattern with automatic activation.
// Left/Right arrows move between tabs, Home/End jump to the first/last tab.
document.querySelectorAll('[data-ui-tabs]').forEach((widget) => {
  const tabs = [...widget.querySelectorAll('[role="tab"]')];

  const select = (tab, moveFocus = true) => {
    for (const other of tabs) {
      const selected = other === tab;
      other.setAttribute('aria-selected', String(selected));
      other.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(other.getAttribute('aria-controls'));
      if (panel) panel.hidden = !selected;
    }
    if (moveFocus) tab.focus();
  };

  widget.addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab && tabs.includes(tab)) select(tab);
  });

  widget.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(document.activeElement);
    if (index === -1) return;
    const vertical = widget.querySelector('[role="tablist"]').getAttribute('aria-orientation') === 'vertical';
    const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
    const next = vertical ? 'ArrowDown' : 'ArrowRight';
    const rtl = getComputedStyle(widget).direction === 'rtl' && !vertical;

    let target = null;
    if (event.key === (rtl ? prev : next)) target = tabs[(index + 1) % tabs.length];
    else if (event.key === (rtl ? next : prev)) target = tabs[(index - 1 + tabs.length) % tabs.length];
    else if (event.key === 'Home') target = tabs[0];
    else if (event.key === 'End') target = tabs[tabs.length - 1];

    if (target) {
      event.preventDefault();
      select(target);
    }
  });

  // Respect whatever tab the markup marks as selected.
  select(tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0], false);
});
