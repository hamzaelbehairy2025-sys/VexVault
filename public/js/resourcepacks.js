// ══════════════════════════════════════════════════
// resourcepacks.js — Resource Packs page
// ══════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', async () => {
  const grid      = document.getElementById('packs-grid');
  const uploadBtn = document.getElementById('upload-pack-btn');
  const searchInput = document.getElementById('search-input');
  const countEl   = document.getElementById('pack-count');

  let allPacks = [];

  /* ── Show upload button for admin ─────────────*/
  if (Auth.isAdmin()) {
    uploadBtn.style.display = 'inline-flex';
    uploadBtn.addEventListener('click', () => {
      initUploadModal('resourcepack', (newPack) => {
        allPacks.unshift(newPack);
        renderPacks(allPacks);
      });
    });
  }

  /* ── Load packs ───────────────────────────────*/
  async function loadPacks() {
    grid.innerHTML = '<div class="spinner"></div>';
    try {
      const res = await fetch('/api/resourcepacks');
      allPacks  = await res.json();
      renderPacks(allPacks);
    } catch {
      grid.innerHTML = `<div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <h3>Failed to load resource packs</h3>
        <p>Could not connect to the server.</p>
      </div>`;
    }
  }

  /* ── Render ───────────────────────────────────*/
  function renderPacks(list) {
    if (countEl) countEl.textContent = list.length;

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state">
        <div class="empty-icon">📦</div>
        <h3>No resource packs yet</h3>
        <p>${Auth.isAdmin() ? 'Upload the first resource pack using the button above.' : 'Check back soon!'}</p>
      </div>`;
      return;
    }

    grid.innerHTML = list.map(p => buildPackCard(p)).join('');

    grid.querySelectorAll('.btn-download').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        window.location.href = `/api/resourcepacks/${id}/download`;
        showToast('⬇ Download starting...', 'info');
        const pack = allPacks.find(x => x.id === id);
        if (pack) pack.downloads = (pack.downloads || 0) + 1;
      });
    });

    if (Auth.isAdmin()) {
      grid.querySelectorAll('.btn-delete-card').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.id;
          if (!confirm('Delete this resource pack? This cannot be undone.')) return;
          const creds = Auth.adminCredentials();
          if (!creds) { showToast('Session expired.', 'error'); return; }

          const res = await fetch(`/api/resourcepacks/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Basic ${creds}` }
          });
          if (res.ok) {
            allPacks = allPacks.filter(p => p.id !== id);
            renderPacks(allPacks);
            showToast('✔ Resource pack deleted.', 'success');
          } else {
            showToast('❌ Delete failed.', 'error');
          }
        });
      });
    }
  }

  /* ── Card builder ─────────────────────────────*/
  function buildPackCard(p) {
    const imgSrc = p.image ? `/uploads/images/${p.image}` : null;
    const deleteBtn = Auth.isAdmin()
      ? `<button class="btn-delete-card" data-id="${p.id}" title="Delete">🗑</button>`
      : '';
    return `
      <div class="item-card">
        <div class="card-thumbnail">
          ${imgSrc
            ? `<img src="${imgSrc}" alt="${escHtml(p.name)}" loading="lazy">`
            : `<div class="card-thumbnail-placeholder">📦</div>`}
          <span class="card-type-badge badge badge-blue">Resource Pack</span>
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
      const filtered = allPacks.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
      renderPacks(filtered);
    });
  }

  function escHtml(s) {
    return String(s)
      .replace(/&/g,'&amp;')
      .replace(/</g,'&lt;')
      .replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  await loadPacks();
});
