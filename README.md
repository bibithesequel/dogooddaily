# 🌱 DoGoodDaily

> **A lightweight, no-friction web application designed to collect and publicly display positive actions submitted by people worldwide.**

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)
[![Zero Login](https://img.shields.io/badge/Zero%20Login-Frictionless-amber.svg)](#zero-friction-ux)
[![GitHub Pages Ready](https://img.shields.io/badge/Deploy-GitHub%20Pages-blue.svg)](#-deploying-to-github-pages)

---

## 🌍 Overview

**DoGoodDaily** is built on a simple belief: *one kind act ripples across the globe*. It provides a clean, joyous, and fast platform where anyone—anywhere in the world—can log a positive deed in under 30 seconds and inspire others.

---

## ✨ Core Features

- ⚡ **Zero-Friction Submission (< 30 Seconds)**
  - No signup, passwords, or authentication barriers.
  - Three simple fields: **Name** (or one-click *"Stay Anonymous"*), **Country** (with searchable flags), and **Deed Description**.
  - Optional quick category tagging (*Kindness*, *Community*, *Eco & Planet*, *Helping Hand*, *Everyday Hero*).
  - Built-in **"Inspire Me"** prompt generator for kindness ideas.
- 🌍 **Live Total Counter Banner**
  - Prominent, celebratory live banner showing total good deeds logged to date globally.
- 📜 **Public Chronological Feed**
  - Instant live feed showing who did what and where they are located.
  - Interactive reaction cheers (❤️ *Love*, 🙌 *High Five*, 🌟 *Inspired*).
  - Real-time instant search (by name, keyword, or country) and category filtering.
- 🎉 **Micro-Celebrations**
  - Lightweight canvas confetti burst on submission with toast notifications.
- 📱 **Ultra-Lightweight & Responsive**
  - Pure HTML5, modern CSS3 (Plus Jakarta Sans, smooth transitions, mobile-first cards), and vanilla JavaScript.
  - Zero heavy framework baggage, instant load times on any device or network speed.

---

## 🗂️ Project Structure

```
dogooddaily/
├── index.html          # Semantic HTML5 layout (Hero counter, form, and feed)
├── css/
│   └── styles.css      # Design system, accessible palette & micro-interactions
├── js/
│   ├── app.js          # App lifecycle, DOM rendering, reactions & validation
│   ├── data.js         # Initial seeds, country flags list & kindness prompts
│   ├── db.js           # Lightweight DB adapter (LocalStorage + Cloud sync ready)
│   └── confetti.js     # Standalone canvas confetti engine
├── LICENSE             # MIT License
└── README.md           # Documentation & deployment guide
```

---

## 🚀 Quick Start (Local)

Because **DoGoodDaily** is built with modern vanilla web standards, you can run it immediately without complex build steps:

1. Clone or download the repository:
   ```bash
   git clone https://github.com/bibithesequel/dogooddaily.git
   cd dogooddaily
   ```

2. Open `index.html` in any modern web browser:
   - On Windows: double-click `index.html` or run:
     ```powershell
     Start-Process index.html
     ```
   - Or serve with any static server (e.g. VS Code Live Server, Python `python -m http.server 8000`, etc.).

---

## 🌐 Deploying to GitHub Pages (Free 1-Click Hosting)

You can host **DoGoodDaily** live on the web for free via GitHub Pages:

1. Go to your repository on GitHub: `https://github.com/bibithesequel/dogooddaily`
2. Navigate to **Settings** > **Pages**.
3. Under **Build and deployment** > **Source**, choose **Deploy from a branch**.
4. Select branch `main` (or `master`) and folder `/ (root)`, then click **Save**.
5. Your live site will be ready at `https://bibithesequel.github.io/dogooddaily/` within seconds!

---

## 🔌 Database & Backend Extensibility

The persistence layer in [`js/db.js`](js/db.js) uses a clean adapter pattern:
- **Default (Offline-First)**: High-speed browser `localStorage` seeded with diverse international deeds.
- **Cloud Sync Ready**: Easily plug in Firebase Cloud Firestore, Supabase, or a REST API backend by adjusting `js/db.js` to broadcast across multiple users globally in real time.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE) — feel free to use, customize, and spread good deeds freely!
