# 📚 DSA Notes Navigator

A GitHub-style web app to **browse, read, and navigate structured markdown notes** (especially DSA notes) with a clean sidebar, table of contents, fast search, and keyboard shortcuts.

Built with **Next.js App Router**, optimized for **readability, performance, and learning workflows**.

---

## ✨ Features

### ✅ Core Features
- 📂 **GitHub Repository Scanner**  
  Paste any GitHub repo URL and instantly browse its markdown files.

- 🧭 **Sidebar Navigation**
  - Topics grouped by folders
  - Expand / collapse sections
  - Active file highlighting
  - Auto-scroll to active file

- 📑 **Table of Contents (TOC)**
  - Auto-generated from `h2` / `h3`
  - Scroll-based active section highlighting
  - Click to jump to sections
  - Mobile-friendly behavior

- 🔍 **Fast File Search**
  - `Ctrl / Cmd + K` search modal
  - Fuzzy search across files & topics

- ⌨️ **Keyboard Shortcuts**
  - `Ctrl + K` → Search
  - `Ctrl + B` → Toggle Sidebar
  - `Ctrl + Shift + B` → Toggle TOC
  - `Ctrl + Shift + C` → Collapse Sidebar
  - `Ctrl + + / - / 0` → Zoom controls

- 🔎 **Markdown Reader**
  - GitHub-flavored markdown (GFM)
  - Syntax highlighting
  - Copy-to-clipboard for code blocks
  - Adjustable font scaling

- 📱 **Mobile-First Design**
  - Responsive sidebar & TOC
  - Stable scrolling
  - No hydration hacks

---

## 🧠 Architecture Highlights

- **Next.js App Router (Server + Client components)**
- **Single scroll container** (predictable scroll behavior)
- **No duplicate data fetching**
- **Cached GitHub API usage**
- **Context-based TOC + Scroll coordination**
- **No global state library needed**

---

## 🗂️ Project Structure

```
app/
├─ page.tsx # Home (GitHub repo input)
├─ repo/
│ └─ [owner]/[repo]/
│ ├─ layout.tsx # RepoShell wrapper
│ ├─ page.tsx # Redirect to first markdown file
│ └─ file/
│ ├─ page.tsx # File index redirect
│ └─ [...path]/
│ └─ page.tsx # Markdown viewer
components/
├─ RepoShell.tsx
├─ Sidebar.tsx
├─ TableOfContents.tsx
├─ TopNavbar.tsx
├─ MarkdownViewer.tsx
├─ SidebarSearch.tsx
└─ Skeleton components
lib/
├─ github.ts # GitHub API helpers
└─ indexer.ts # Tree → structured index


---

## 🚀 Planned Enhancements

These features are **intentionally planned** (not abandoned):

- 🔄 **Refresh Repository Button**  
  Manually re-fetch GitHub data without reloading the app.

- 🏠 **Home Navigation Button**  
  Return to the repository input screen from anywhere.

- ✍️ **Dry Run / Draw Mode**
  - Canvas overlay for sketching
  - Useful for DSA dry runs and explanations
  - Toggle on/off instantly

---

## 🛠️ Tech Stack

- **Next.js 16 (App Router + Turbopack)**
- **React 18**
- **TypeScript**
- **Tailwind CSS**
- **GitHub REST API**
- **Fuse.js** (search)

---

## 🎯 Why This Project?

This app was built to:
- Improve **learning workflows**
- Reduce friction when revising DSA
- Practice **real-world Next.js architecture**
- Focus on **UX correctness**, not just visuals

It’s designed to be **extendable**, **maintainable**, and **explainable in interviews**.

---

## 📌 Getting Started (Local)

```bash
git clone <this-repo>
cd dsa-notes-navigator
npm install
npm run dev
