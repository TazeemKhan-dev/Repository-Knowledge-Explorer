# 📘 DSA Notes Navigator

A **production-grade DSA learning system** built with **Next.js**, designed to power a **focused, structured study environment** for **Data Structures & Algorithms** using **author-maintained GitHub markdown notes**.

Built for **active problem-solving and long-term revision**, not passive reading.

---

## 🚀 Overview

**DSA Notes Navigator** is a personal learning system that turns a curated DSA markdown repository into a calm, predictable workspace for daily practice and revision.

It combines:
- A GitHub-style file explorer  
- A dynamic Table of Contents  
- A **Flashcard-style Revision Mode**  
- A client-side sketching layer  

to support **understanding, recall, and interview preparation**.

The system is engineered with **strict backend-enforced GitHub API protection**, ensuring reliability and fair usage under real-world conditions.

---

## ✨ Key Features

### 📂 Navigation & Reading
- **Sidebar Explorer:** GitHub-style file tree with persistent folder state.
- **Table of Contents:** Auto-generated from markdown headings with active-section tracking.
- **GitHub-Flavored Markdown (GFM):** Accurate rendering with copy-ready code blocks.
- **Reading Comfort:** Persistent font zoom and a single, stable scroll container.

---

### 📘 Revision Mode (Active Recall)
- Flashcard-style learning instead of long-form reading.
- Front: Problem statement and examples  
- Back: Approach-wise code and explanations  
- Keyboard navigation between approaches.
- Shares the same access rules as Reading Mode.

---

### ⌨️ Keyboard-First UX
Designed for speed and focus on desktop, with graceful fallback on mobile.

- `[` / `]` → Toggle Sidebar / TOC  
- `Ctrl + K` → Global Search  
- `Alt + ← / →` → Previous / Next note  
- `Ctrl + \` / `Ctrl + Shift + \` → Split View  
- `D` → Draw Mode  
- `T` → Toggle Theme  
- `?` → Shortcut Guide  

Shortcuts adapt automatically based on device capability.

---

### ✏️ Sketch & Think
- Client-side drawing overlay for dry runs and diagrams.
- Non-destructive and isolated from markdown.
- Seamless switching between read, scroll, and draw.

---

### 🎓 Onboarding
- Guided, skippable tour.
- Explains navigation, revision mode, split view, draw tools, and fair usage.
- Shown only once per device.
- Can be manually restarted from the Info panel.

---

### 🔐 Fair Access & API Protection
- All GitHub access is server-side.
- Session-bound access tokens.
- Daily or lifetime quota enforcement.
- Backend-enforced blocking with explicit UX.

Blocked users see:
- The exact reason
- Retry option
- Token entry
- Contact option

No silent failures.  
No partial UI.

---

## ⚡ Performance & Safety
- SPA navigation with **zero route remounts**
- Single scroll container (no window scroll)
- No exposed GitHub credentials
- Quota consumed **only after successful fetch**
- Predictable behavior under limits

---

## 🧠 Architecture Highlights

- **RepoShell:** Persistent SPA state orchestrator.
- **Zero-Remount Navigation:** React state + hash-based routing.
- **Single Scroll Container:** Stable TOC, keyboard, and navigation sync.
- **Split View Without Duplication:** Shared state, independent panes.
- **Backend-First Access Control:** Frontend never decides access.

---

## 🗂️ Project Structure

```text
app/
├─ layout.tsx
├─ page.tsx
├─ globals.css
│
├─ api/
│  ├─ markdown/route.ts
│  ├─ token/route.ts
│  └─ admin/
│     ├─ login/route.ts
│     └─ tokens/route.ts
│
components/
├─ RepoShell.tsx
├─ RepoContent.tsx
├─ RevisionMode.tsx
├─ Sidebar.tsx
├─ SidebarSearch.tsx
├─ TopNavbar.tsx
├─ TableOfContents.tsx
├─ MarkdownViewer.tsx
├─ MarkdownSkeleton.tsx
├─ DrawOverlay.tsx
├─ TokenEntryModal.tsx
├─ GlobalBlockedScreen.tsx
├─ InfoModal.tsx
│
├─ info/
│  ├─ AboutThisApp.tsx
│  ├─ KeyboardShortcutsInfo.tsx
│  └─ FairUsageInfo.tsx
│
lib/
├─ redis.ts
└─ token.ts

```

## 🛠️ Tech Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Search:** Fuse.js
- **Icons:** Lucide React
- **Storage:** Upstash Redis
- **API:** GitHub REST API

---

## 🎯 Design Principles

- Clarity over clever UI  
- Predictable behavior over hidden interactions  
- Revision and recall over speed  
- Backend authority over client trust  
- Stability over premature abstraction  

Built as a **serious DSA learning system** and a **portfolio-grade engineering project**.

---

## 📌 Attribution & License

© **Tazeem Khan**

- Educational use allowed  
- Attribution required  
- Commercial reuse prohibited  

Licensed under **CC BY-NC 4.0**
