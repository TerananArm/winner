---
name: edusched-ai
description: >-
  Complete blueprint, runbook, design system, and pitfalls memory for EduSched AI
  (vocational college timetabling & academic scheduling web app with Supabase + Vercel).
  Use this skill both when building a similar system from scratch (blank project) and
  whenever modifying, debugging, styling, printing, or deploying EduSched AI.
---

# EduSched AI — Project Skill & Memory

EduSched AI is a vanilla HTML/CSS/JavaScript web application deployed on Vercel (`https://winner-neon.vercel.app`) backed by Supabase (`https://abbasgbtgyyxvpztnrfe.supabase.co`).

## Workspace Map

- **Entry & Auth**: [login.html](../../../login.html), [js/main.js](../../../js/main.js), [js/supabase-config.js](../../../js/supabase-config.js)
- **Dashboard**: [index.html](../../../index.html), [js/dashboard.js](../../../js/dashboard.js), [css/dashboard.css](../../../css/dashboard.css)
- **Timetable & AI Scheduler**: [schedule.html](../../../schedule.html), [js/schedule.js](../../../js/schedule.js), [css/schedule.css](../../../css/schedule.css), [js/ai-copilot.js](../../../js/ai-copilot.js), [css/ai-copilot.css](../../../css/ai-copilot.css)
- **CRUD & Academic Data**:
  - [rooms.html](../../../rooms.html) / [js/rooms.js](../../../js/rooms.js)
  - [groups.html](../../../groups.html) / [js/groups.js](../../../js/groups.js)
  - [students.html](../../../students.html) / [js/students.js](../../../js/students.js)
  - [teachers.html](../../../js/teachers.js) / [teachers.html](../../../teachers.html)
  - [subjects.html](../../../subjects.html) / [js/subjects.js](../../../js/subjects.js)
  - [teaching-load.html](../../../teaching-load.html) / [js/teaching-load.js](../../../js/teaching-load.js) / [css/teaching-load.css](../../../css/teaching-load.css)
  - [registration.html](../../../registration.html) / [js/registration.js](../../../js/registration.js) / [css/registration.css](../../../css/registration.css)
  - [help.html](../../../help.html)
- **Global Design System**: [css/main.css](../../../css/main.css)

## Non-Negotiable Project Rules

1. **Modular Multi-File Architecture (ห้ามรวมทุกอย่างไว้ใน `index.html` ไฟล์เดียว)**:
   - **Must** separate pages, styles, and scripts into dedicated files (`index.html`, `login.html`, `schedule.html`, `rooms.html`, `groups.html`, `students.html`, `teachers.html`, `subjects.html`, `teaching-load.html`, `registration.html`, `help.html`), separate `css/*.css` stylesheets, and separate `js/*.js` modules.
   - Never dump all pages, CSS, or application logic into a single monolithic `index.html`.
2. **Hybrid AI Engine with AGA (Adaptive Genetic Algorithm)**:
   - The scheduling engine **must** implement **Hybrid AI: CSP (Constraint Satisfaction Problem) + Adaptive Genetic Algorithm (AGA)** (`Phase 1: CSP + Heuristic` followed by `Phase 2: AGA Optimization` with adaptive mutation/crossover & soft-constraint fitness), paired with Mulberry32 Seed PRNG, O(1) Collision Detection + FNV-1a Audit Hash, Live Benchmark, and LLM Explainability Agent.
3. **Timetable Scope (Mon–Fri, Periods 1–10 ending at 19:00)**:
   - Only Monday–Friday (`วันจันทร์` – `วันศุกร์`), NO Saturday/Sunday.
   - Morning assembly `07:45 - 08:00`, Periods `1–4` (`08:00 - 12:00`), Lunch `12:00 - 13:00`, Periods `5–10` (`13:00 - 19:00`).
   - Whenever changing period limits, update **all** of: `schedule.html` table headers & modal `<select>`, `js/schedule.js` (`renderTimetable`, `generateOfficialPrintHtml`, drag/drop boundary `newPeriodEnd > 10`, Excel/CSV export), and `css/schedule.css` (`col-period` widths).
2. **No Ellipsis Truncation on Timetable Cells**:
   - Room names and teacher names must wrap naturally (`white-space: normal; word-break: break-word; overflow-wrap: break-word;`) and include `title="..."` tooltips. Never re-add `text-overflow: ellipsis; white-space: nowrap;` to `.osc-room`, `.osc-person`, or `.official-subj-table td.cell-left`.
3. **Official Print Layout (A4 Landscape)**:
   - Screen preview and `@media print` (`#officialPrintDoc`) must remain clean black-and-white official format without college logos/headers, scaled to `width: 100%; height: 194mm;` with `20mm` day rows so it fills 1 A4 Landscape page without bottom whitespace or spilling onto page 2.
4. **Dual Theme Support (Dark + Light Mode)**:
   - Every UI change MUST support both Dark Mode and `[data-theme="light"]` with high contrast (`Noto Sans Thai` + `Inter`).
   - All 7 dashboard `.stat-card` items must use solid multi-stop `--card-*` gradients (never semi-transparent `rgba`).
5. **Real Data Only (No Mockups)**:
   - Use live Supabase tables; offline fallbacks in `AUTH.login` must only execute `if (!client)`.

## References

- **Build-From-Scratch Blueprint (Blank Project → Full App)**: [references/build-from-scratch.md](./references/build-from-scratch.md)
- **All Past Mistakes & Exact Fixes**: [references/pitfalls-and-fixes.md](./references/pitfalls-and-fixes.md)
- **Supabase Tables & Auth Architecture**: [references/database-and-auth.md](./references/database-and-auth.md)

## Verification Workflow

After any edit:
1. Validate all modified JS files with `node -c js/main.js js/schedule.js js/supabase-config.js` (and any edited page JS).
2. Check both Dark Mode and Light Mode contrast/styles, plus Safari `<select>` compatibility if touching forms.
3. Commit and push to `origin/main` so Vercel auto-deploys.
