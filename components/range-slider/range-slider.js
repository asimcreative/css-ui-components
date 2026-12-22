// Range slider: keeps the filled track (--_fill) and the <output> in sync.
// data-prefix / data-suffix on the output add units, e.g. "Rs " and "k".
document.querySelectorAll('[data-ui-range]').forEach((range) => {
  const input = range.querySelector('input[type="range"]');
  const output = range.querySelector('[data-ui-range-output]');
  if (!input) return;

  const update = () => {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const percent = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--_fill', `${percent}%`);
    if (output) {
      output.textContent = `${output.dataset.prefix || ''}${input.value}${output.dataset.suffix || ''}`;
    }
  };

  input.addEventListener('input', update);
  update();
});
