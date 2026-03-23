// ══════════════════════════════════════════════════
// nav.js — shared navbar, auth state, toast system
// ══════════════════════════════════════════════════

/* ── Auth Helpers ─────────────────────────────────*/
const Auth = {
  save(user) {
    localStorage.setItem('vexvault_user', JSON.stringify(user));
  },
  get() {
    try { return JSON.parse(localStorage.getItem('vexvault_user')); }
    catch { return null; }
  },
  logout() {
    localStorage.removeItem('vexvault_user');
    window.location.href = '/';
  },
  isAdmin() {
    const u = Auth.get();
    return u && u.isAdmin === true;
  },
  /** Returns base64 credentials for the admin API */
  adminCredentials() {
    const u = Auth.get();
    if (!u) return null;
    // We stored email but not raw password — we store it temporarily on login
    const pw = localStorage.getItem('vexvault_pw');
    if (!pw) return null;
    return btoa(`${u.email}:${pw}`);
  }
};

/* ── Navbar Setup ─────────────────────────────────*/
function initNavbar() {
  const navbar     = document.getElementById('navbar');
  const hamburger  = document.querySelector('.nav-hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const user       = Auth.get();

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });
  navbar.classList.toggle('scrolled', window.scrollY > 20);

  // Active link highlight
  const links = document.querySelectorAll('.nav-links a, #mobile-menu a');
  links.forEach(link => {
    if (link.href === window.location.href ||
        link.pathname === window.location.pathname) {
      link.classList.add('active');
    }
  });

  // Auth buttons
  const authButtons   = document.getElementById('nav-auth-buttons');
  const userBadge     = document.getElementById('nav-username-badge');
  const logoutBtn     = document.getElementById('nav-logout-btn');

  if (user) {
    if (userBadge) {
      userBadge.textContent = `⚡ ${user.username}`;
      userBadge.style.display = 'inline-block';
    }
    if (authButtons)  authButtons.style.display = 'none';
    if (logoutBtn)    logoutBtn.style.display    = 'inline-flex';
  } else {
    if (userBadge)    userBadge.style.display    = 'none';
    if (authButtons)  authButtons.style.display  = 'flex';
    if (logoutBtn)    logoutBtn.style.display     = 'none';
  }

  // Hamburger toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  // Logout button
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      Auth.logout();
    });
  }
}

/* ── Toast System ─────────────────────────────────*/
function showToast(message, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* ── Format date ──────────────────────────────────*/
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' });
}

/* ── Format downloads ─────────────────────────────*/
function formatNum(n) {
  if (n >= 1000) return (n/1000).toFixed(1) + 'k';
  return String(n || 0);
}

/* ── Init on DOM ready ────────────────────────────*/
document.addEventListener('DOMContentLoaded', initNavbar);
