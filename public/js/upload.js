// ══════════════════════════════════════════════════
// upload.js — Drag & Drop + Upload Modal
// ══════════════════════════════════════════════════

/**
 * Initialises upload modal for plugins or resourcepacks.
 *
 * @param {string} type  'plugin' | 'resourcepack'
 * @param {Function} onSuccess  callback(newItem) after upload
 */
function initUploadModal(type, onSuccess) {
  const isPlugin  = type === 'plugin';
  const endpoint  = isPlugin ? '/api/plugins/upload' : '/api/resourcepacks/upload';
  const fileField = isPlugin ? 'jar' : 'zip';
  const fileExt   = isPlugin ? '.jar' : '.zip';
  const fileLabel = isPlugin ? 'JAR File' : 'ZIP File';

  /* ── Build modal HTML ─────────────────────────*/
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h3 class="gradient-text">⬆ Upload ${isPlugin ? 'Plugin' : 'Resource Pack'}</h3>
        <button class="modal-close" id="modal-close-btn" aria-label="Close">✕</button>
      </div>
      <form class="upload-form" id="upload-form" novalidate>

        <div class="form-group">
          <label>Name *</label>
          <input type="text" class="upload-input" id="upload-name"
                 placeholder="${isPlugin ? 'e.g. OldCombat' : 'e.g. Neon Textures'}"
                 required maxlength="80">
        </div>

        <div class="form-group">
          <label>Description *</label>
          <textarea class="upload-input" id="upload-desc"
                    placeholder="Describe your ${isPlugin ? 'plugin' : 'resource pack'}..."
                    required maxlength="600"></textarea>
        </div>

        <div class="form-group">
          <label>Cover Image (optional)</label>
          <div class="drop-zone" id="image-drop">
            <input type="file" id="image-input" accept="image/*">
            <div class="drop-icon">🖼</div>
            <div class="drop-text-main">Drop image here</div>
            <div class="drop-text-sub">PNG, JPG, WEBP — or <span>browse</span></div>
          </div>
          <img class="image-preview" id="image-preview" alt="Preview">
        </div>

        <div class="form-group">
          <label>${fileLabel} * (only ${fileExt} allowed)</label>
          <div class="drop-zone" id="file-drop">
            <input type="file" id="file-input" accept="${fileExt}">
            <div class="drop-icon">${isPlugin ? '🧩' : '📦'}</div>
            <div class="drop-text-main">Drop ${fileExt} here</div>
            <div class="drop-text-sub">Only <strong>${fileExt}</strong> files accepted — or <span>browse</span></div>
            <div class="file-name-display" id="file-name-display" style="display:none"></div>
          </div>
          <div class="upload-progress" id="upload-progress">
            <div class="progress-bar"><div class="progress-fill" id="progress-fill"></div></div>
          </div>
        </div>

        <button type="submit" class="btn-upload-submit" id="upload-submit-btn">
          ⬆ UPLOAD NOW
        </button>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  /* ── Refs ─────────────────────────────────────*/
  const form        = overlay.querySelector('#upload-form');
  const closeBtn    = overlay.querySelector('#modal-close-btn');
  const imageInput  = overlay.querySelector('#image-input');
  const imageDrop   = overlay.querySelector('#image-drop');
  const imagePreview= overlay.querySelector('#image-preview');
  const fileInput   = overlay.querySelector('#file-input');
  const fileDrop    = overlay.querySelector('#file-drop');
  const fileNameEl  = overlay.querySelector('#file-name-display');
  const submitBtn   = overlay.querySelector('#upload-submit-btn');
  const progressWrap= overlay.querySelector('#upload-progress');
  const progressFill= overlay.querySelector('#progress-fill');

  /* ── Close ────────────────────────────────────*/
  const close = () => overlay.remove();
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', function esc(e) {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); }
  });

  /* ── Image drag & drop + preview ─────────────*/
  setupDropZone(imageDrop, imageInput, ['image/jpeg','image/png','image/gif','image/webp'], (file) => {
    imagePreview.src = URL.createObjectURL(file);
    imagePreview.classList.add('visible');
    imageDrop.classList.add('file-selected');
    imageDrop.querySelector('.drop-text-main').textContent = file.name;
  });

  /* ── File drag & drop ─────────────────────────*/
  setupDropZone(fileDrop, fileInput, [fileExt.slice(1)], (file) => {
    fileDrop.classList.add('file-selected');
    fileNameEl.textContent = `✔ ${file.name}`;
    fileNameEl.style.display = 'block';
    fileDrop.querySelector('.drop-text-main').textContent = 'File selected!';
  });

  /* ── Submit ───────────────────────────────────*/
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = overlay.querySelector('#upload-name').value.trim();
    const desc = overlay.querySelector('#upload-desc').value.trim();
    const fileFile  = fileInput.files[0];
    const imageFile = imageInput.files[0];

    if (!name || !desc) {
      showToast('Please fill in name and description.', 'error');
      return;
    }
    if (!fileFile) {
      showToast(`Please select a ${fileExt} file.`, 'error');
      return;
    }

    const creds = Auth.adminCredentials();
    if (!creds) {
      showToast('Session expired. Please log in again.', 'error');
      return;
    }

    submitBtn.disabled    = true;
    submitBtn.textContent = 'UPLOADING...';
    progressWrap.classList.add('show');

    const formData = new FormData();
    formData.append('name',        name);
    formData.append('description', desc);
    formData.append(fileField,     fileFile);
    if (imageFile) formData.append('image', imageFile);

    try {
      // Fake progress while uploading
      let prog = 0;
      const ticker = setInterval(() => {
        prog = Math.min(prog + Math.random() * 15, 85);
        progressFill.style.width = prog + '%';
      }, 200);

      const res  = await fetch(endpoint, {
        method:  'POST',
        headers: { 'Authorization': `Basic ${creds}` },
        body:    formData
      });
      clearInterval(ticker);
      progressFill.style.width = '100%';

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      showToast(`✔ ${name} uploaded successfully!`, 'success');
      close();
      if (onSuccess) onSuccess(isPlugin ? data.plugin : data.pack);

    } catch (err) {
      showToast(`❌ Upload failed: ${err.message}`, 'error');
      submitBtn.disabled    = false;
      submitBtn.textContent = '⬆ UPLOAD NOW';
      progressWrap.classList.remove('show');
      progressFill.style.width = '0%';
    }
  });
}

/* ── Generic drop zone setup ──────────────────────*/
function setupDropZone(zone, input, allowedTypes, onFile) {
  // Native input change
  input.addEventListener('change', () => {
    if (input.files[0]) onFile(input.files[0]);
  });

  // Drag events
  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('dragover');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (!file) return;

    // Validate type
    const ext = file.name.split('.').pop().toLowerCase();
    const mimeOk = allowedTypes.some(t =>
      file.type.startsWith(t) || t === ext
    );
    if (!mimeOk) {
      showToast(`❌ Invalid file type. Allowed: .${allowedTypes.join(', .')}`, 'error');
      return;
    }

    // Assign to input
    const dt = new DataTransfer();
    dt.items.add(file);
    input.files = dt.files;
    onFile(file);
  });
}
