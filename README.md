# 📘 DSA Notes Navigator

A **production-grade DSA learning platform** built with **Next.js**, designed to transform raw GitHub markdown repositories into a **focused, interactive study environment** for **Data Structures & Algorithms**.

Built for **active problem-solving, not passive reading.**

---

## 🚀 Overview

**DSA Notes Navigator** converts a standard GitHub repository into a structured, distraction-free learning workspace.

It combines:
- A GitHub-style file explorer  
- A dynamic Table of Contents  
- A **Flashcard-style Revision Mode**  
- A client-side sketching layer  

to support deep understanding, recall, and interview readiness.

The system is engineered with **strict GitHub API protection**, ensuring reliability, fairness, and long-term sustainability under real-world usage.

---

## ✨ Key Features

### 📂 Navigation & Reading
- **Sidebar Explorer:** GitHub-style file tree with persistent folder state.
- **Table of Contents:** Auto-generated from markdown headings with active-section tracking.
- **GitHub-Flavored Markdown (GFM):** Accurate rendering with copy-ready code blocks.
- **Reading Comfort:** Persistent font zoom and stable single-scroll layout.

---

### 📘 Revision Mode (Active Recall)
- Flashcard-style learning instead of long-form reading.
- Front: Problem + Examples  
- Back: Approach-wise Code  
- Keyboard navigation between approaches.
- Shares the same access rules as Reading Mode.

---

### ⌨️ Keyboard-First UX
Designed for speed and flow:

- `[` / `]` → Toggle Sidebar / TOC  
- `Ctrl + K` → Global Search  
- `Alt + ← / →` → Previous / Next  
- `Ctrl + \` / `Ctrl + Shift + \` → Split View  
- `D` → Draw Mode  
- `T` → Toggle Theme  
- `?` → Shortcut Guide  

Shortcuts adapt to device capabilities.

---

### ✏️ Sketch & Solve
- Canvas overlay for dry runs and diagrams.
- Non-destructive, client-only.
- Seamless switch between read, scroll, and draw.

---

### 🎓 Onboarding
- Guided, skippable tour.
- Explains navigation, power features, and fair-usage limits.
- Shown only once per device.

---

### 🔐 Fair Access & API Protection
- Server-side GitHub fetching.
- Session-bound access tokens.
- Daily / lifetime quota enforcement.
- Backend-enforced blocking with clear UX.

Blocked users see:
- Exact reason
- Retry option
- Token entry
- Contact option

No silent failures. No partial UI.

---

## ⚡ Performance & Safety
- SPA navigation with **zero route remounts**
- Single scroll container
- No exposed GitHub credentials
- Quota consumed **only after successful fetch**
- Predictable behavior under limits

---

## 🧠 Architecture Highlights

- **RepoShell:** Persistent SPA state machine.
- **Zero-Remount Navigation:** State + hash-based routing.
- **Single Scroll Container:** Stable TOC & keyboard sync.
- **Split View Without Duplication:** Shared state, independent panes.
- **Backend-First Access Control:** Frontend never decides access.

---

## 🗂️ Project Structure

```text
app/
├─ layout.tsx
├─ page.tsx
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
└─ GlobalBlockedScreen.tsx
│
lib/
├─ github.ts
├─ token.ts
├─ redis.ts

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

## 🎯 Design Philosophy

- Learning clarity > feature bloat  
- Predictable UX > clever hacks  
- Keyboard efficiency > mouse dependency  
- Backend authority > client trust  
- Architectural stability > premature abstraction  

Built as both a **DSA mastery tool** and a **portfolio-grade engineering system.**

---

## 📌 Attribution & Usage

© **Tazeem Khan**

- Educational use allowed  
- Attribution required  
- Commercial reuse prohibited  

Licensed under **CC BY-NC 4.0**
