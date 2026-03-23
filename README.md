# ⚡ VexVault

> Premium Minecraft Plugin & Resource Pack Hub — 100% Free Downloads

---

## 🗂 Project Structure

```
VexVault/
├── server.js                     ← Main Express server (entry point)
├── package.json                  ← Dependencies
├── data/                         ← Auto-created JSON databases
│   ├── users.json
│   ├── plugins.json
│   └── resourcepacks.json
├── uploads/                      ← Auto-created uploaded files
│   ├── jars/                     ← Plugin .jar files
│   ├── zips/                     ← Resource pack .zip files
│   └── images/                   ← Cover images
├── routes/
│   ├── auth.js                   ← /api/auth/login|register
│   ├── plugins.js                ← /api/plugins
│   └── resourcepacks.js          ← /api/resourcepacks
├── middleware/
│   └── authMiddleware.js         ← Admin-only route protection
└── public/                       ← Frontend (HTML + CSS + JS)
    ├── index.html                ← Homepage
    ├── plugins.html              ← Plugins page
    ├── resourcepacks.html        ← Resource Packs page
    ├── login.html                ← Login page
    ├── register.html             ← Register page
    ├── 404.html                  ← Not found
    ├── css/
    │   ├── global.css            ← Variables, reset, utilities
    │   ├── navbar.css            ← Navigation bar
    │   ├── hero.css              ← Homepage hero + footer
    │   ├── cards.css             ← Plugin/pack cards + modal
    │   ├── auth.css              ← Login / Register forms
    │   └── upload.css            ← Drag & Drop upload
    └── js/
        ├── nav.js                ← Navbar + Auth helpers + Toast
        ├── auth.js               ← Login & Register logic
        ├── upload.js             ← Upload modal + Drag & Drop
        ├── plugins.js            ← Plugins page
        └── resourcepacks.js      ← Resource packs page
```

---

## 🚀 How to Run

### 1. Install Node.js
Download from https://nodejs.org (LTS version recommended, v18+)

### 2. Open a terminal in the VexVault folder

On Windows: Right-click the folder → "Open in Terminal"
On Mac/Linux: `cd` into the folder

### 3. Install dependencies
```bash
npm install
```

### 4. Start the server
```bash
npm start
```

### 5. Open your browser and go to:
```
http://localhost:3000
```

---

## 👑 Admin Account (Pre-seeded)

| Field    | Value                          |
|----------|--------------------------------|
| Email    | hamza.elbehairy2025@gmail.com  |
| Password | hamza2025@2025                 |

When logged in with this account, you will see the **Upload** button on the Plugins and Resource Packs pages.

---

## 📦 Features

- ✅ Login & Register system (email + password, bcrypt hashed)
- ✅ Duplicate account detection on Register
- ✅ "Account not found" message on Login
- ✅ Admin-only Upload button (only for hamza's account)
- ✅ Drag & Drop file upload
  - Plugins page → only `.jar` files accepted
  - Resource Packs page → only `.zip` files accepted
- ✅ Cover image upload with live preview
- ✅ Download counter per item
- ✅ Search / filter
- ✅ Admin can delete items
- ✅ Discord footer on every page: `skiderd`
- ✅ Fully responsive (mobile, tablet, desktop)
- ✅ Dark theme with red neon aesthetic

---

## 🔧 Change Port

Edit `server.js`, line 4:
```js
const PORT = process.env.PORT || 3000;  // change 3000 to whatever you want
```

---

## 🌐 Host Online (Optional)

You can host on:
- **Railway.app** → free tier, easy deploy
- **Render.com** → free tier
- **VPS** (DigitalOcean, Contabo) → full control

---

## 💬 Discord

For custom work: **skiderd**
