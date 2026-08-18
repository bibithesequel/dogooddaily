# 🌱 DoGoodDaily

> **A lightweight, no-friction web application designed to collect and publicly display positive actions submitted by people worldwide — with built-in moderation & spam filtering.**

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![Zero Login](https://img.shields.io/badge/Zero%20Login-Frictionless-amber.svg)](#zero-friction-ux)
[![Moderation](https://img.shields.io/badge/🛡️%20Moderation-Spam%20Filtered-blue.svg)](#-moderation--control-center)
[![GitHub Pages Ready](https://img.shields.io/badge/Deploy-GitHub%20Pages-brightgreen.svg)](#-deploying-to-github-pages)

---

## 🌍 Live Demo
🚀 **Live Site:** [https://bibithesequel.github.io/dogooddaily/](https://bibithesequel.github.io/dogooddaily/)  
🛡️ **Moderation Control Center:** [https://bibithesequel.github.io/dogooddaily/admin.html](https://bibithesequel.github.io/dogooddaily/admin.html)

---

## ✨ Core Features

### 1. ⚡ Zero-Friction Public Submission (< 30s)
- **Zero Login Barrier**: Anyone globally can log a kind deed in seconds.
- **Form Fields**: **Name** (or 1-click *"Stay Anonymous"*), **Country** (with searchable flags), and **Deed Description**.
- **Category Chips**: Quick tagging (*Kindness*, *Community*, *Eco & Planet*, *Helping Hand*, *Everyday Hero*).
- **"💡 Inspire Me" Button**: Instant rotating idea generator.
- **Celebratory Confetti**: Joyful canvas particle effect on submission.

### 2. 🌍 Live Total Counter Banner
- Top-level real-time tally of all positive deeds logged worldwide with live pulsing indicator.

### 3. 📜 Live Chronological Feed & Reactions
- Clean feed with country flags, timestamps, and category pills.
- Interactive cheers (❤️ *Love*, 🙌 *High Five*, 🌟 *Inspired*).
- Instant search (by keyword, country, or name) and category filters.

### 4. 🛡️ Moderation & Control Center (`admin.html`)
- **Passcode Protected Dashboard**:
  - Default Passcode: `dogoodadmin` *(changeable directly in the settings tab)*.
- **Smart Content Scanner (`js/moderation.js`)**:
  - Automatically detects crypto scams, repetitive bot spam, promotional URLs, vulgarity, and suggestive keywords.
  - Auto-quarantines suspicious submissions so they never reach the public feed unapproved.
- **Full Moderation Capabilities**:
  - 🗑️ **Delete**: Permanently remove inappropriate deeds.
  - 👁️ **Hide / Unhide**: Instant 1-click toggle to suppress entries from the public feed without deleting data.
  - ✏️ **Edit & Redact**: Inline modal editor to fix typos or redact problematic phrases.
  - 🧹 **Bulk Cleanup**: One-click "Delete All Flagged Spam" action.
  - 📥 **Export Data**: Download all deeds as JSON backup.
- **Customizable Prohibited Word Blocklist**:
  - Add or remove custom blocked words directly from the Admin UI.
  - Re-scan existing deeds with newly added keyword rules at any time.

---

## 🗂️ Project Structure

```
dogooddaily/
├── index.html          # Public Landing Page (Hero counter, form, live feed)
├── admin.html          # Owner Moderation & Control Center
├── css/
│   └── styles.css      # Design system, accessible palette & moderation UI
├── js/
│   ├── app.js          # Public app controller, optimistic rendering & cheers
│   ├── admin.js        # Moderation dashboard controller & CRUD operations
│   ├── moderation.js   # Smart content filter, spam scanner & blocklist rules
│   ├── db.js           # Lightweight DB adapter (LocalStorage + Cloud sync hooks)
│   ├── data.js         # Initial seeds, country flags & kindness prompts
│   └── confetti.js     # Standalone canvas particle engine
├── LICENSE             # MIT License
└── README.md           # Documentation & guides
```

---

## 🚀 Quick Start (Local)

1. Clone the repository:
   ```bash
   git clone https://github.com/bibithesequel/dogooddaily.git
   cd dogooddaily
   ```

2. Open `index.html` (public feed) or `admin.html` (control panel) in your web browser:
   - On Windows: double-click `index.html` or run:
     ```powershell
     Start-Process index.html
     ```

---

## 🌐 Deploying to GitHub Pages

1. Go to repository settings on GitHub: `https://github.com/bibithesequel/dogooddaily/settings/pages`
2. Under **Build and deployment** > **Branch**, choose `main` and folder `/ (root)`.
3. Click **Save**.
4. Your site is live at `https://bibithesequel.github.io/dogooddaily/`.

---

## 📄 License

This project is open source and licensed under the [MIT License](LICENSE).
