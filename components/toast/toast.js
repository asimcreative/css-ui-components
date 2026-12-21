// Toasts: call uiToast({ title, message, tone, duration }) from your own code,
// or add data-ui-toast="success|info|warning|danger" to any button.
// Toasts are announced through the polite live region and stay while hovered or focused.
(() => {
  const icons = {
    success: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-5m0-3h.01"/>',
    warning: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4m0 4h.01"/>',
    danger: '<circle cx="12" cy="12" r="10"/><path d="M15 9l-6 6m0-6 6 6"/>',
  };

  const region = () => {
    let element = document.querySelector('[data-ui-toast-region]');
    if (!element) {
      element = document.createElement('div');
      element.className = 'ui-toast-region';
      element.setAttribute('role', 'status');
      element.setAttribute('aria-live', 'polite');
      element.dataset.uiToastRegion = '';
      document.body.append(element);
    }
    return element;
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function dismiss(toast) {
    if (toast.classList.contains('is-leaving')) return;
    if (reduceMotion.matches) {
      toast.remove();
      return;
    }
    toast.classList.add('is-leaving');
    // The timer bar's animationend bubbles up here too, so wait for the toast's own.
    toast.addEventListener('animationend', (event) => {
      if (event.target === toast) toast.remove();
    });
  }

  function uiToast({ title = '', message = '', tone = 'info', duration = 5000 } = {}) {
    const toast = document.createElement('div');
    toast.className = `ui-toast ui-toast--${icons[tone] ? tone : 'info'}`;
    toast.style.setProperty('--ui-toast-life', `${duration}ms`);

    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('class', 'ui-toast__icon');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = icons[tone] || icons.info;

    const body = document.createElement('div');
    body.className = 'ui-toast__body';
    const heading = document.createElement('p');
    heading.className = 'ui-toast__title';
    heading.textContent = title;
    const text = document.createElement('p');
    text.className = 'ui-toast__message';
    text.textContent = message;
    body.append(heading, text);

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'ui-toast__close';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    close.addEventListener('click', () => dismiss(toast));

    const timer = document.createElement('span');
    timer.className = 'ui-toast__timer';
    timer.setAttribute('aria-hidden', 'true');
    // The timer bar's animation decides when the toast leaves, so hover and focus pause both.
    timer.addEventListener('animationend', () => dismiss(toast));

    toast.append(icon, body, close, timer);
    region().append(toast);
    return toast;
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-ui-toast]');
    if (!trigger) return;
    uiToast({
      tone: trigger.dataset.uiToast,
      title: trigger.dataset.uiToastTitle,
      message: trigger.dataset.uiToastMessage,
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const toast = event.target.closest && event.target.closest('.ui-toast');
    if (toast) dismiss(toast);
  });

  window.uiToast = uiToast;
})();
