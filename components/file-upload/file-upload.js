// File upload: drag highlight, drop support and a list of the chosen files.
// Files over data-max-mb (default 10) are flagged instead of silently dropped.
// The file picker applies the input's accept and multiple attributes, but a
// drop does not, so dropped files of another type are flagged too and only
// the first one is kept when the input takes a single file.
document.querySelectorAll('[data-ui-upload]').forEach((upload) => {
  const input = upload.querySelector('input[type="file"]');
  const zone = upload.querySelector('.ui-upload__zone');
  const list = upload.querySelector('[data-ui-upload-list]');
  const maxBytes = Number(upload.dataset.maxMb || 10) * 1024 * 1024;
  if (!input || !zone || !list) return;

  // accept="image/*,.pdf,application/zip": extensions, MIME types, type/*.
  const accepted = (file) => {
    const rules = (input.accept || '').split(',').map((rule) => rule.trim().toLowerCase()).filter(Boolean);
    if (rules.length === 0) return true;
    const name = file.name.toLowerCase();
    const type = (file.type || '').toLowerCase();
    return rules.some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule);
      if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    });
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    // Just under 1 MB rounds to 1024 KB: show it as 1.0 MB instead.
    if (bytes < 1024 * 1024 && Math.round(bytes / 1024) < 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const render = () => {
    list.replaceChildren(
      ...[...input.files].map((file) => {
        const item = document.createElement('li');
        const tooBig = file.size > maxBytes;
        const wrongType = !accepted(file);
        item.className = `ui-upload__file${tooBig || wrongType ? ' ui-upload__file--error' : ''}`;
        const name = document.createElement('span');
        name.textContent = file.name;
        const meta = document.createElement('span');
        if (wrongType) meta.textContent = 'File type not allowed';
        else meta.textContent = tooBig ? `Too large (${formatSize(file.size)})` : formatSize(file.size);
        item.append(name, meta);
        return item;
      }),
    );
  };

  input.addEventListener('change', render);

  let depth = 0;
  zone.addEventListener('dragenter', (event) => {
    event.preventDefault();
    depth += 1;
    upload.classList.add('is-dragging');
  });
  zone.addEventListener('dragover', (event) => event.preventDefault());
  zone.addEventListener('dragleave', () => {
    depth -= 1;
    if (depth <= 0) upload.classList.remove('is-dragging');
  });
  zone.addEventListener('drop', (event) => {
    event.preventDefault();
    depth = 0;
    upload.classList.remove('is-dragging');
    const files = event.dataTransfer?.files;
    if (!files?.length) return;
    if (input.multiple || files.length === 1) {
      input.files = files;
    } else {
      const single = new DataTransfer();
      single.items.add(files[0]);
      input.files = single.files;
    }
    render();
  });
});
