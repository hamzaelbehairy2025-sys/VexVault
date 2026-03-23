const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

/**
 * Send a 6-digit verification code to the given email.
 */
async function sendVerificationCode(toEmail, code, username) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { margin:0; padding:0; background:#04060d; font-family:'Segoe UI',sans-serif; }
        .wrap { max-width:480px; margin:40px auto; background:#0c1020; border:1px solid rgba(255,34,68,0.2); border-radius:16px; overflow:hidden; }
        .header { background:linear-gradient(135deg,#ff2244,#c0392b); padding:32px; text-align:center; }
        .header h1 { margin:0; color:#fff; font-size:2rem; letter-spacing:0.1em; }
        .header p  { margin:6px 0 0; color:rgba(255,255,255,0.8); font-size:0.9rem; }
        .body { padding:32px; }
        .body p { color:#94a3b8; font-size:0.95rem; line-height:1.6; }
        .code-box { background:#04060d; border:2px solid #ff2244; border-radius:12px; padding:24px; text-align:center; margin:24px 0; }
        .code { font-size:2.8rem; font-weight:700; letter-spacing:0.3em; color:#ff2244; font-family:'Courier New',monospace; }
        .expire { color:#64748b; font-size:0.8rem; margin-top:8px; }
        .footer { padding:20px 32px; border-top:1px solid rgba(255,255,255,0.05); text-align:center; }
        .footer p { color:#334155; font-size:0.75rem; margin:0; }
        .footer strong { color:#ff2244; }
      </style>
    </head>
    <body>
      <div class="wrap">
        <div class="header">
          <h1>⚡ VexVault</h1>
          <p>Email Verification</p>
        </div>
        <div class="body">
          <p>Hey <strong style="color:#e2e8f0;">${username}</strong>! 👋</p>
          <p>Thanks for signing up at <strong style="color:#ff2244;">VexVault</strong>. Use the code below to verify your email address:</p>
          <div class="code-box">
            <div class="code">${code}</div>
            <div class="expire">⏳ Expires in 10 minutes</div>
          </div>
          <p>If you didn't create an account, you can safely ignore this email.</p>
        </div>
        <div class="footer">
          <p>© 2025 <strong>VexVault</strong> · For custom plugins: discord <strong>skiderd</strong></p>
        </div>
      </div>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from:    '"VexVault" <Vexvault1@gmail.com>',
    to:      toEmail,
    subject: `${code} — VexVault Email Verification`,
    html
  });
}

module.exports = { sendVerificationCode };
