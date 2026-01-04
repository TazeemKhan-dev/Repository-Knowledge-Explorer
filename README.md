# 📘 DSA Notes Navigator

A **production-grade DSA notes platform** built with Next.js that provides a focused, GitHub-style experience for browsing, reading, and practicing structured **Data Structures & Algorithms notes**.

Designed for **active learning workflows**, not just passive reading.

---

## 🚀 Overview

**DSA Notes Navigator** transforms a standard GitHub repository into an interactive study environment. It features a custom file-tree explorer, a dynamic Table of Contents, and an **interactive sketching layer** for dry-running algorithms in real-time.

The platform is optimized for **GitHub API efficiency** using server-side fetching and intelligent request deduplication.

---

## ✨ Key Features

### 📂 Navigation & Reading
- **Sidebar Explorer:** File-tree navigation with persistent folder states (saved to LocalStorage).
- **Table of Contents:** Auto-generated from headers with active-section tracking as you scroll.
- **GFM Rendering:** High-fidelity GitHub Flavored Markdown with syntax highlighting and code-copy support.
- **Reading Comfort:** Dynamic font scaling (Zoom) that persists across sessions.

### ⌨️ Keyboard-First UX (Gold Standard)
Optimized for developers who hate leaving the keyboard:
- `[` / `]` → Toggle Sidebar / Table of Contents
- `Ctrl + K` → Global Instant Search
- `D` → Toggle Sketch/Draw Mode
- `?` → Open Keyboard Shortcut Cheat Sheet
- `Alt + ← / →` → Navigate Sequential Problems
- `Ctrl + ↑` → Scroll to Top / Toggle Navbar (Focus Mode)



### ✏️ Sketch & Solve (Dry Run Mode)
- **Canvas Overlay:** Draw directly over your notes to visualize data structures.
- **Integrated Toolbar:** Pen, eraser, and color selection.
- **Non-Destructive:** Sketching is a client-side layer; it never alters your markdown files.
- **Smart Feedback:** Cursor-based tool indicators for a native app feel.

### 🎓 Onboarding
- **Device-Aware Tour:** A built-in guided tour that introduces features based on whether the user is on Desktop or Mobile.

### ⚡ Performance & Security
- **Server-Side Fetching:** GitHub API calls are handled server-side to protect rate limits.
- **Request Deduplication:** Minimizes redundant API calls.
- **Responsive Architecture:** Dynamic UI that filters features (like shortcuts) based on screen size.

---

## 🧠 Architecture Highlights

- **Next.js App Router:** Utilizing Server Components for SEO and Client Components for interactivity.
- **Context-Driven State:** Using React Context for scroll coordination and TOC synchronization without the overhead of Redux/Zustand.
- **Layout Composition:** Decoupled `RepoShell` for a stable UI that doesn't re-render during navigation.
- **Persistent Preferences:** Zero-latency layout restoration using `LocalStorage`.



---

## 🗂️ Project Structure

```text
app/
├─ repo/[owner]/[repo]/
│  ├─ layout.tsx          # Persistent Shell (Tour, Search, Draw)
│  └─ file/[...path]/     # Dynamic MD Rendering
components/
├─ RepoShell.tsx          # Central Logic Hub (Shortcuts, State)
├─ DrawOverlay.tsx        # Sketching Layer
├─ SidebarSearch.tsx      # Algolia-style Quick Search
├─ TableOfContents.tsx    # Scroll-sync Navigation


## 🛠️ Tech Stack

The project leverages a modern, type-safe stack designed for high performance and seamless developer experience.

* **Framework:** [Next.js](https://nextjs.org/) (App Router, Turbopack)
* **Language:** [TypeScript](https://www.typescriptlang.org/)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Interactivity:** [React Sketch Canvas](https://github.com/vinothpandian/react-sketch-canvas)
* **Icons:** [Lucide React](https://lucide.dev/)
* **API:** [GitHub REST API](https://docs.github.com/en/rest)

---

This project intentionally prioritizes **clarity, performance, and learning UX** over feature breadth.


