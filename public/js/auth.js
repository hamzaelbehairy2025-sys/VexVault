document.addEventListener('DOMContentLoaded', () => {

  /* ── LOGIN ──────────────────────────────────────*/
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn      = loginForm.querySelector('.auth-submit');
      const errEl    = document.getElementById('login-error');
      const email    = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      errEl.classList.remove('show');
      btn.disabled = true; btn.textContent = 'LOGGING IN...';

      try {
        const res  = await fetch('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email,password}) });
        const data = await res.json();
        if (!res.ok) {
          errEl.textContent = data.error === 'not_found'      ? '❌ Account not found. Please go to Register first.'
                            : data.error === 'wrong_password' ? '❌ Wrong password. Please try again.'
                            :                                   '❌ Login failed. Please try again.';
          errEl.classList.add('show');
          btn.disabled = false; btn.textContent = 'LOGIN';
          return;
        }
        Auth.save(data.user);
        localStorage.setItem('vexvault_pw', password);
        showToast(`✔ Welcome back, ${data.user.username}!`, 'success');
        setTimeout(() => { window.location.href = '/'; }, 800);
      } catch {
        errEl.textContent = '❌ Network error. Is the server running?';
        errEl.classList.add('show');
        btn.disabled = false; btn.textContent = 'LOGIN';
      }
    });
  }

  /* ── REGISTER ───────────────────────────────────*/
  const regForm = document.getElementById('register-form');
  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn      = regForm.querySelector('.auth-submit');
      const errEl    = document.getElementById('register-error');
      const username = document.getElementById('reg-username').value.trim();
      const email    = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;
      const confirm  = document.getElementById('reg-confirm').value;

      errEl.classList.remove('show');

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(email)) {
        errEl.textContent = '❌ Please enter a valid email address.';
        errEl.classList.add('show'); return;
      }
      const allowed = ['gmail.com','yahoo.com','hotmail.com','outlook.com','icloud.com','proton.me','protonmail.com','live.com'];
      if (!allowed.includes(email.split('@')[1]?.toLowerCase())) {
        errEl.textContent = '❌ Only Gmail, Yahoo, Hotmail, Outlook or iCloud emails allowed.';
        errEl.classList.add('show'); return;
      }
      if (password !== confirm) {
        errEl.textContent = '❌ Passwords do not match.';
        errEl.classList.add('show'); return;
      }
      if (password.length < 6) {
        errEl.textContent = '❌ Password must be at least 6 characters.';
        errEl.classList.add('show'); return;
      }

      btn.disabled = true; btn.textContent = 'SENDING CODE...';

      try {
        const res  = await fetch('/api/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({username,email,password}) });
        const data = await res.json();
        if (!res.ok) {
          errEl.textContent = data.error === 'already_registered' ? '⚠️ This email is already registered. Go to Login.' :
                              data.error === 'email_send_failed'  ? '❌ Could not send email. Check your email address.' :
                                                                    '❌ Registration failed. Please try again.';
          if (data.error === 'already_registered') errEl.innerHTML = '⚠️ Already registered! <a href="/login.html">Go to Login</a>';
          errEl.classList.add('show');
          btn.disabled = false; btn.textContent = 'CREATE ACCOUNT';
          return;
        }
        // Save pending email and redirect to verify
        sessionStorage.setItem('vexvault_pending_email', email);
        showToast('📧 Verification code sent! Check your inbox.', 'info');
        setTimeout(() => { window.location.href = '/verify.html'; }, 800);
      } catch {
        errEl.textContent = '❌ Network error. Is the server running?';
        errEl.classList.add('show');
        btn.disabled = false; btn.textContent = 'CREATE ACCOUNT';
      }
    });
  }

  if ((loginForm || regForm) && Auth.get()) { window.location.href = '/'; }
});
