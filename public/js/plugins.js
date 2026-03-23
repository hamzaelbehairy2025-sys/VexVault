// ══════════════════════════════════════════════════
// plugins.js — Plugins page
// ══════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', async () => {
  const grid      = document.getElementById('plugins-grid');
  const uploadBtn = document.getElementById('upload-plugin-btn');
  const searchInput = document.getElementById('search-input');
  const countEl   = document.getElementById('plugin-count');

  let allPlugins = [];

  /* ── Show upload button for admin ─────────────*/
  if (Auth.isAdmin()) {
    uploadBtn.style.display = 'inline-flex';
    uploadBtn.addEventListener('click', () => {
      initUploadModal('plugin', (newPlugin) => {
        allPlugins.unshift(newPlugin);
        renderPlugins(allPlugins);
      });
    });
  }

  /* ── Load plugins ─────────────────────────────*/
  async function loadPlugins() {
    grid.innerHTML = '<div class="spinner"></div>';
    try {
      const res  = await fetch('/api/plugins');
      allPlugins = await res.json();
      renderPlugins(allPlugins);
    } catch {
      grid.innerHTML = `<div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <h3>Failed to load plugins</h3>
        <p>Could not connect to the server.</p>
      </div>`;
    }
  }

  /* ── Render ───────────────────────────────────*/
  function renderPlugins(list) {
    if (countEl) countEl.textContent = list.length;

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state">
        <div class="empty-icon">🧩</div>
        <h3>No plugins yet</h3>
        <p>${Auth.isAdmin() ? 'Upload the first plugin using the button above.' : 'Check back soon!'}</p>
      </div>`;
      return;
    }

    grid.innerHTML = list.map(p => buildPluginCard(p)).join('');

    // Attach download handlers
    grid.querySelectorAll('.btn-download').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        window.location.href = `/api/plugins/${id}/download`;
        showToast('⬇ Download starting...', 'info');
        // Update local counter
        const plugin = allPlugins.find(x => x.id === id);
        if (plugin) plugin.downloads = (plugin.downloads || 0) + 1;
      });
    });

    // Attach delete handlers (admin only)
    if (Auth.isAdmin()) {
      grid.querySelectorAll('.btn-delete-card').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.id;
          if (!confirm('Delete this plugin? This cannot be undone.')) return;
          const creds = Auth.adminCredentials();
          if (!creds) { showToast('Session expired.', 'error'); return; }

          const res = await fetch(`/api/plugins/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Basic ${creds}` }
          });
          if (res.ok) {
            allPlugins = allPlugins.filter(p => p.id !== id);
            renderPlugins(allPlugins);
            showToast('✔ Plugin deleted.', 'success');
          } else {
            showToast('❌ Delete failed.', 'error');
          }
        });
      });
    }
  }

  /* ── Card builder ─────────────────────────────*/
  function buildPluginCard(p) {
    const imgSrc = p.image
      ? `/uploads/images/${p.image}`
      : null;
    const deleteBtn = Auth.isAdmin()
      ? `<button class="btn-delete-card" data-id="${p.id}" title="Delete">🗑</button>`
      : '';
    return `
      <div class="item-card">
        <div class="card-thumbnail">
          ${imgSrc
            ? `<img src="${imgSrc}" alt="${escHtml(p.name)}" loading="lazy">`
            : `<div class="card-thumbnail-placeholder">🧩</div>`}
          <span class="card-type-badge badge badge-red">Plugin</span>
        </div>
        <div class="card-body">
          <div class="card-name">${escHtml(p.name)}</div>
          <p class="card-desc">${escHtml(p.description)}</p>
          <div class="card-meta">
            <span class="card-date">📅 ${formatDate(p.uploadedAt)}</span>
            <span class="card-downloads">⬇ ${formatNum(p.downloads)}</span>
          </div>
          <div class="card-actions">
            <button class="btn-download" data-id="${p.id}">⬇ Download</button>
            ${deleteBtn}
          </div>
        </div>
      </div>`;
  }

  /* ── Search ───────────────────────────────────*/
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase().trim();
      const filtered = allPlugins.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
      renderPlugins(filtered);
    });
  }

  /* ── Util ─────────────────────────────────────*/
  function escHtml(s) {
    return String(s)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  await loadPlugins();
});
