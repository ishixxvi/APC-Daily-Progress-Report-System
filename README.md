<div align="center">

<img src="public/alpha-logo.png" alt="Alpha Premier Group of Companies" width="116" />

<h1>APG Daily Progress Report System</h1>

<hr />

<p>
  <strong>The Internal Operations, Attendance &amp; Intern Progress Tracking Platform.</strong>
</p>

<p>
  Built to streamline daily attendance check-ins, synchronized task checklists, live listing &amp; inquiry leaderboards,<br />
  and automated Weekly School Report &amp; Intern Turnover exports for Alpha Premier Group of Companies.
</p>

<p>
  <img src="https://img.shields.io/badge/version-1.0.0-E5B85C?style=flat-square&labelColor=111214" alt="Version 1.0.0" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white&labelColor=111214" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white&labelColor=111214" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white&labelColor=111214" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white&labelColor=111214" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Remotion-4-E5B85C?style=flat-square&labelColor=111214" alt="Remotion 4" />
  <img src="https://img.shields.io/badge/license-Proprietary-8F6B13?style=flat-square&labelColor=111214" alt="Proprietary License" />
</p>

<p>
  <a href="#about">About</a> &nbsp;•&nbsp;
  <a href="#features">Features</a> &nbsp;•&nbsp;
  <a href="#tech-stack">Tech Stack</a> &nbsp;•&nbsp;
  <a href="#getting-started">Getting Started</a> &nbsp;•&nbsp;
  <a href="#credits">Credits</a>
</p>

<br />

<img src="public/app-preview.png" alt="APG Daily Progress Report System Dashboard Preview" width="100%" />

</div>

<br />

## About

The **APG Daily Progress Report System** replaces fragmented shared documents and manual spreadsheet tabs with a unified, keyboard-friendly operations workspace for **Alpha Premier Group of Companies**. Teams log daily office attendance, break down multi-step deliverables with synchronized sub-task checklists, track property listings and client inquiries in real time, and generate ready-to-sign management, school, and internship handover reports in seconds.

---

## Features

- **Smart Year Selector & Interactive Calendar** — Switch seamlessly across years (`2025`, `2026`, `2027+`), jump directly to logged dates in the monthly calendar popover, or view chronological **All Days** summaries.
- **Real-Time KPI Cards & Monthly Leaderboards** — Live counters for monthly **Total Listings** and **Total Inquiries**, complete with automatically ranked **Top Lister** and **Top Inquirer** indicators.
- **One-Click Daily Attendance (`Add Intern`)** — Search active interns, bulk check in present staff with **Select All**, and guard against duplicate daily entries automatically.
- **Task Table & Synchronized Checklists** — Inline task editing, time-range logging, quick listing/inquiry steppers, `+ ☐` sub-task checklists, multi-line paste auto-splitting, and automatic sub-task completion when status switches to **Completed**.
- **Intern Directory & Archiving (`Manage Interns`)** — Auto-incremented employee numbers (`APG-2026-...`), inline profile updates, non-destructive archiving for finished interns, and zero-log profile cleanup.
- **Automated Word & PDF Exports**:
  - **Progress Report PDFs** for Selected Day, Weekly (Mon–Fri), and Monthly management summaries.
  - **Weekly School Report (`.docx` & `.pdf`)** with a Monday–Friday date picker, one-click bullet-to-narrative paragraph conversion, inline editing, and formal signature blocks.
  - **Intern Turnover Document (`.docx` & `.pdf`)** that scans historical logs, filters routine daily quotas, supports `Ctrl+B` bold formatting, and assigns teammate handover responsibilities.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend Framework** | React 19, TypeScript, Vite 8 |
| **Styling & UI Icons** | Tailwind CSS v4, Lucide React, Motion |
| **Document Generation** | `jspdf`, `jspdf-autotable`, `docx` |
| **Promo & Tutorial Video** | Remotion 4 (`promo-video/` workspace) |

---

## Getting Started

### Prerequisites

- **Node.js** `18+` and **npm**

### Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in any required local values:
   ```bash
   cp .env.example .env.local
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Typecheck & production build:**
   ```bash
   npm run lint
   npm run build
   ```

### Promo & Tutorial Video Studio (Optional)

The Remotion video project lives cleanly inside `promo-video/`:

```bash
cd promo-video
npm install
npm run studio
```

---

## Credits

<div align="center">

<p>
  <strong>Designed &amp; Developed by Kizziah Ishi C. De Guerto</strong><br />
  For <strong>Alpha Premier Group of Companies</strong>
</p>

</div>
