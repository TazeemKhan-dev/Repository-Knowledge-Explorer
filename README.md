# 📘 DSA Notes Navigator

A **production-grade DSA learning platform** built with **Next.js**, designed to transform raw GitHub markdown repositories into a **focused, interactive study environment** for **Data Structures & Algorithms**.

Built for **active problem-solving**, not passive reading.

---

## 🚀 Overview

**DSA Notes Navigator** converts a standard GitHub repository into a structured, distraction-free learning workspace.  
It combines a GitHub-style file explorer, a dynamic Table of Contents, and an **interactive sketching layer** to support real-time dry runs and algorithm visualization.

The system is optimized for **GitHub API efficiency**, using server-side fetching, caching, and request deduplication to remain fast and rate-limit safe.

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
- **Zero Friction:** Shown only once, fully skippable, and state-aware.

---

### ⚡ Performance & Safety
- **Server-Side GitHub Fetching:** No client-side tokens, no exposed credentials.
- **Request Deduplication:** Prevents redundant API calls across navigation.
- **SPA Navigation:** Hash-based URL syncing with **zero route remounts**.
- **Single Scroll Container:** Predictable scrolling, stable TOC sync, and mobile-safe behavior.
- **Responsive by Design:** UI and shortcuts adapt cleanly across screen sizes.

---

## 🧠 Architecture Highlights

This project is engineered as a **stable SPA-style shell** over dynamic GitHub content, optimized for **predictable navigation, performance, and learning flow**.

- **Persistent Layout Shell (`RepoShell`)**  
  Acts as the single source of truth for navigation, keyboard shortcuts, overlays, split view, and scroll coordination — preventing unnecessary remounts during file changes.

- **Zero-Remount Navigation**  
  File navigation updates React state + URL hash (`/#path`) without triggering route transitions, ensuring:
  - Stable scroll container
  - Preserved UI state
  - Instant navigation feedback

- **Single Scroll Container Architecture**  
  All reading happens inside one controlled scroll context, enabling:
  - Accurate TOC synchronization
  - Predictable keyboard scrolling
  - Mobile-safe behavior
  - No scroll jitter across navigation

- **Context-Driven Coordination (No Global State Library)**  
  Scroll position, headings, and file state are synchronized using lightweight React Contexts instead of Redux/Zustand — avoiding overengineering while remaining deterministic.

- **Split View Without Route Duplication**  
  Vertical and horizontal split views render multiple markdown instances inside the same shell, sharing navigation state without duplicating routes or breaking keyboard logic.

- **Client-Safe GitHub Fetching Layer**  
  GitHub API access is handled server-side with caching and request deduplication, ensuring rate-limit safety without exposing tokens to the client.

---

## 🗂️ Project Structure (Authoritative)

```text
app/
├─ layout.tsx            
├─ page.tsx               

components/
├─ RepoShell.tsx          
├─ RepoContent.tsx        
├─ Sidebar.tsx            
├─ SidebarSearch.tsx       
├─ TopNavbar.tsx           
├─ TableOfContents.tsx   
├─ MarkdownViewer.tsx     
├─ MarkdownSkeleton.tsx   
├─ SidebarSkeleton.tsx    
├─ DrawOverlay.tsx        

lib/
├─ github.ts               
├─ indexer.ts              

styles/
└─ globals.css
```

## 🛠️ Tech Stack

A modern, type-safe stack focused on performance and developer experience:

- **Framework:** Next.js (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Sketching:** React Sketch Canvas
- **Icons:** Lucide React
- **Search:** Fuse.js
- **API:** GitHub REST API

---

## 🎯 Design Philosophy

This project intentionally prioritizes:

- **Learning clarity over feature bloat**
- **Predictable UX over clever hacks**
- **Keyboard efficiency over mouse-heavy interaction**
- **Architecture stability over premature abstraction**

Built as both a **personal DSA mastery tool** and a **portfolio-grade engineering project**.

---

## 📌 Attribution & Usage

© 2026 **Tazeem Khan**

This repository contains **personal learning notes** and a custom-built learning platform.

- ✅ You are free to **read, learn from, and fork** this project for educational purposes.
- ❌ You may **not republish or sell** the content as your own work.
- 🧠 If you build upon this project, **clear attribution is required**.

This project is licensed under **CC BY-NC 4.0**.
