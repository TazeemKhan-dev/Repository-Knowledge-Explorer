# 📘 DSA Notes Navigator

A **production-grade DSA learning platform** built with **Next.js**, designed to transform raw GitHub markdown repositories into a **focused, interactive study environment** for **Data Structures & Algorithms**.

Built for **active problem-solving**, not passive reading.

---

## 🚀 Overview

**DSA Notes Navigator** converts a standard GitHub repository into a structured, distraction-free learning workspace.  
It combines a GitHub-style file explorer, a dynamic Table of Contents, and an **interactive sketching layer** to support real-time dry runs and algorithm visualization.

The system is engineered with **strict GitHub API protection**, ensuring reliability, fairness, and long-term sustainability under real-world usage.

---

## ✨ Key Features

### 📂 Navigation & Reading
- **Sidebar Explorer:** GitHub-style file tree with persistent folder state (saved in `localStorage`).
- **Table of Contents:** Auto-generated from markdown headings with scroll-synced active section tracking.
- **GitHub-Flavored Markdown (GFM):** Accurate rendering with syntax highlighting and one-click code copy.
- **Reading Comfort:** Persistent font zoom for long study sessions.

---

### ⌨️ Keyboard-First UX (Developer-Grade)
Designed for developers who prefer speed over clicks:

- `[` / `]` → Toggle Sidebar / Table of Contents  
- `Ctrl + K` → Global instant search  
- `D` → Toggle Sketch / Dry-Run mode  
- `?` → Keyboard shortcut cheat sheet  
- `Alt + ← / →` → Previous / Next problem  
- `Alt + = / - / 0` → Zoom in / out / reset  

Shortcuts automatically adapt based on device (desktop vs mobile).

---

### ✏️ Sketch & Solve (Dry-Run Mode)
- **Canvas Overlay:** Draw directly over markdown to visualize trees, stacks, graphs, and pointers.
- **Integrated Tools:** Pen, eraser, undo/redo, clear, and quick controls.
- **Non-Destructive:** Sketching is fully client-side and never mutates markdown content.
- **Fluid UX:** Seamless switching between reading, scrolling, and drawing.

---

### 🎓 Onboarding Experience
- **Guided Tour:** Device-aware onboarding that introduces features progressively.
- **Usage Transparency:** Explains navigation, shortcuts, and fair-usage limits clearly.
- **Zero Friction:** Shown only once, fully skippable, and state-aware.

---

### 🔐 Fair Access & API Protection
To protect GitHub API usage and ensure fair access for everyone:

- **Server-side GitHub fetching** (no exposed tokens)
- **Session-bound access tokens**
- **Daily usage limits** to prevent abuse
- **Quota enforced before GitHub API calls**
- **Clear blocked-state UX** when limits are reached

If access is restricted, users are shown a dedicated screen with:
- Clear reason (daily limit, token in use, disabled token)
- Retry option
- Manual token entry
- Direct contact option for extended access

This ensures **predictable behavior instead of silent failures**.

---

## ⚡ Performance & Safety
- **Server-Side GitHub Fetching:** No client-side tokens, no exposed credentials.
- **Request Deduplication:** Prevents redundant API calls across navigation.
- **SPA Navigation:** Hash-based URL syncing with **zero route remounts**.
- **Single Scroll Container:** Predictable scrolling, stable TOC sync, and mobile-safe behavior.
- **Responsive by Design:** UI and shortcuts adapt cleanly across screen sizes.

---

## 🧠 Architecture Highlights

This project is engineered as a **stable SPA-style shell** over dynamic GitHub content, optimized for **predictable navigation, performance, and learning flow**.

- **Persistent Layout Shell (`RepoShell`)**  
  Central orchestrator for navigation, keyboard shortcuts, overlays, split view, access state, and scroll coordination.

- **Zero-Remount Navigation**  
  File navigation updates React state + URL hash (`/#path`) without triggering route transitions, ensuring:
  - Stable scroll container
  - Preserved UI state
  - Instant navigation feedback

- **Single Scroll Container Architecture**  
  Enables:
  - Accurate TOC synchronization
  - Predictable keyboard scrolling
  - Mobile-safe behavior
  - No scroll jitter across navigation

- **Context-Driven Coordination**  
  Lightweight React Contexts manage scroll, headings, and file state — avoiding unnecessary global state libraries.

- **Split View Without Route Duplication**  
  Vertical and horizontal split views share the same navigation state without duplicating routes or breaking keyboard logic.

- **Backend-Enforced Access Control**  
  All GitHub API access is validated server-side with quota checks and session locking.

---

## 🗂️ Project Structure (Authoritative)

```text
app/
├─ layout.tsx
├─ page.tsx
├─ api/
│  ├─ markdown/route.ts        # Protected GitHub markdown fetch
│  └─ admin/
│     ├─ login/route.ts        # Admin authentication
│     └─ tokens/route.ts       # Token management APIs
│
components/
├─ RepoShell.tsx
├─ RepoContent.tsx
├─ Sidebar.tsx
├─ SidebarSearch.tsx
├─ TopNavbar.tsx
├─ TableOfContents.tsx
├─ MarkdownViewer.tsx
├─ MarkdownSkeleton.tsx
├─ DrawOverlay.tsx
├─ TokenEntryModal.tsx
└─ GlobalBlockedScreen.tsx
│
lib/
├─ github.ts                  # GitHub fetch helpers
├─ token.ts                   # Quota + session lock logic
├─ redis.ts                   # Upstash Redis client
└─ indexer.ts                 # Repo indexing logic
│
styles/
└─ globals.css
```
## 🛠️ Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Sketching:** Canvas-based client overlay
- **Icons:** Lucide React
- **Search:** Fuse.js
- **Storage:** Upstash Redis
- **API:** GitHub REST API

---

## 🎯 Design Philosophy

This project intentionally prioritizes:

- **Learning clarity over feature bloat**
- **Predictable UX over clever hacks**
- **Keyboard efficiency over mouse-heavy interaction**
- **Backend-enforced safety over client trust**
- **Architecture stability over premature abstraction**

Built as both a **personal DSA mastery tool** and a **portfolio-grade engineering project**.

---


## 📌 Attribution & Usage

© **Tazeem Khan**

This repository contains **personal learning notes** and a **custom-built learning platform**.

- ✅ You may **read, learn from, and fork** this project for educational purposes.
- ❌ You may **not republish or sell** the content as your own work.
- 🧠 If you build upon this project, **clear attribution is required**.

Licensed under **CC BY-NC 4.0**.
