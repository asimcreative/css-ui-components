// File upload: drag highlight, drop support and a list of the chosen files.
// Files over data-max-mb (default 10) are flagged instead of silently dropped.
document.querySelectorAll('[data-ui-upload]').forEach((upload) => {
  const input = upload.querySelector('input[type="file"]');
  const zone = upload.querySelector('.ui-upload__zone');
  const list = upload.querySelector('[data-ui-upload-list]');
  const maxBytes = Number(upload.dataset.maxMb || 10) * 1024 * 1024;
  if (!input || !zone || !list) return;

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const render = () => {
    list.replaceChildren(
      ...[...input.files].map((file) => {
        const item = document.createElement('li');
        const tooBig = file.size > maxBytes;
        item.className = `ui-upload__file${tooBig ? ' ui-upload__file--error' : ''}`;
        const name = document.createElement('span');
        name.textContent = file.name;
        const meta = document.createElement('span');
        meta.textContent = tooBig ? `Too large (${formatSize(file.size)})` : formatSize(file.size);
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
    if (event.dataTransfer?.files.length) {
      input.files = event.dataTransfer.files;
      render();
    }
  });
});
