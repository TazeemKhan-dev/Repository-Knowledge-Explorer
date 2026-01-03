# 📘 DSA Notes Navigator

A **production-grade DSA notes platform** built with Next.js that provides a focused, GitHub-style experience for browsing, reading, and practicing structured **Data Structures & Algorithms notes**.

Designed for **learning workflows**, not generic repository browsing.

---

## 🚀 Overview

**DSA Notes Navigator** offers a clean, distraction-free environment to study DSA concepts using markdown-based notes.  
It features sidebar-driven navigation, a dynamic table of contents, keyboard-first controls, and an interactive **dry-run drawing mode** for problem solving.

The app is optimized for **performance and GitHub API efficiency** using server-side fetching, caching, and request deduplication.

---

## ✨ Key Features

### 📂 Navigation & Reading
- Sidebar-based file tree navigation
- Expand / collapse folders
- Active file highlighting with auto-scroll
- GitHub-flavored markdown rendering (GFM)
- Code block copy support
- Adjustable font scaling

### 🧭 Table of Contents
- Auto-generated from `h2` / `h3`
- Active section highlighting on scroll
- Click-to-scroll navigation
- Mobile-safe behavior

### ⌨️ Keyboard-First UX
- `Ctrl / Cmd + K` → Search
- `Ctrl + B` → Toggle sidebar
- `Ctrl + Shift + B` → Toggle TOC
- `Ctrl + Shift + C` → Collapse sidebar
- `Alt + ← / →` → Previous / Next problem
- Zoom controls (`Ctrl + + / - / 0`)

### ✏️ Dry Run / Draw Mode
- Canvas overlay for sketching and dry runs
- Pen, eraser, stroke width & color selection
- Save → scroll → resume workflow
- Movable & minimizable toolbar
- Cursor feedback for drawing / erasing
- Fully client-side (no markdown mutation)

### ⚡ Performance & Safety
- Server-side GitHub API access only
- Cached and deduplicated requests
- Debounced refresh to protect rate limits
- Single scroll container for stable UX
- No client-side tokens or insecure inputs

---

## 🧠 Architecture Highlights

- **Next.js App Router** (Server + Client Components)
- **Layout-based composition** for repo shell
- **Single source of truth** for GitHub data
- **Context-driven TOC and scroll coordination**
- **No global state library**
- **Mobile-safe, predictable scrolling**

---

## 🗂️ Project Structure

```text
app/
├─ page.tsx                  # Redirects to DSA notes
├─ repo/
│  └─ [owner]/[repo]/
│     ├─ layout.tsx          # RepoShell wrapper
│     ├─ page.tsx            # Redirect to first markdown file
│     └─ file/
│        └─ [...path]/page.tsx # Markdown viewer
components/
├─ RepoShell.tsx
├─ Sidebar.tsx
├─ TopNavbar.tsx
├─ TableOfContents.tsx
├─ MarkdownViewer.tsx
├─ DrawOverlay.tsx
├─ SidebarSearch.tsx
└─ Skeleton components
lib/
├─ github.ts                 # GitHub API helpers
└─ indexer.ts                # Repo tree → structured index

```

## 🛠️ Tech Stack
- **Next.js** (App Router, Turbopack)
- **React 18 + TypeScript**
- **Tailwind CSS**
- **GitHub REST API**
- **react-sketch-canvas**

---

This project intentionally prioritizes **clarity, performance, and learning UX** over feature breadth.
