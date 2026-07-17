---
name: testing-qerp
description: End-to-end test the QERP biopharma ERP (Next.js + Prisma/SQLite). Use when verifying work-order, quality/batch-record, disposition-cascade, audit-trail, or module-rendering behavior in this app.
---

# Testing QERP (biopharma single-use manufacturing ERP)

QERP is a Next.js 14 (App Router) + Prisma/SQLite scaffold. The high-value logic lives in two
**server-action write paths** plus one **release guard**; everything else is read-only rendering.
Focus tests on the write paths — they mutate DB state, cascade to related records, and append to an
immutable audit trail.

## Setup
```bash
cd <repo> && npm install
npm run db:reset          # force-reset schema + reseed biopharma sample data (idempotent)
npm run dev               # http://localhost:3000
```
No credentials/secrets are required (local SQLite). If the dev server may already be running from a
prior session, just re-navigate; otherwise start it in the background and confirm `/` returns 200.

**Always `npm run db:reset` before testing** to get a known baseline, and again after (tests mutate data).

## Seed baseline (verify before mutating)
- Work orders: WO-2401 COMPLETED, WO-2402 IN_PROGRESS, WO-2403 PLANNED.
- Batch records: BR-2401 RELEASED (3/3 QC PASS, lot L-FG-2401 RELEASED); BR-2402 IN_REVIEW
  (checks PASS/PENDING/PENDING, lot L-FG-2402 QUARANTINE).
- Audit log starts at 5 rows.

## Core test flows (UI-driven)
1. **Work-order advance + audit**: Work Orders → WO-2403 (PLANNED) → click "Advance to RELEASED".
   Expect current badge → RELEASED, button → "Advance to IN PROGRESS". Then Audit Trail shows a new
   top row `STATUS_CHANGE / WorkOrder / "WO-2403 moved PLANNED → RELEASED"`.
2. **QC release guard (contrast test)**: Quality → BR-2402 has PENDING checks → "Release lot"
   disabled + amber note. BR-2401 has 3/3 PASS → "Release lot" enabled (green). The contrast proves
   the guard is driven by `checks.every(outcome==="PASS")`, not always-on/off.
3. **Disposition cascade + audit**: On BR-2402 click "Place on hold" → disposition ON HOLD + reviewer/
   date stamped. Open the linked lot (L-FG-2402) in Inventory → status cascaded QUARANTINE → ON HOLD.
   Audit Trail shows new `DISPOSITION / BatchRecord / "BR-2402 dispositioned ON_HOLD"`.

## Supporting/regression checks
- Dashboard KPIs non-zero + reorder alerts table.
- Assemblies detail "Buildable Now" = min over BOM of floor(onHand / qtyPerUnit) — verify the math
  against the limiting component (e.g. Buffer Transfer = 125, tri-clamp 500/4).
- Procurement (POs + AVL) and Sales (SOs + customers) render with computed line values.

## Tips / gotchas
- Mutations are limited to WO status + batch disposition; there are **no create/edit forms** yet, so
  don't plan tests around creating records. If new forms exist later, extend this skill.
- Server actions revalidate paths, so after a mutation the page reflects new state without manual
  refresh; still re-read the DOM to assert the exact badge text.
- Lot detail pages are under `/inventory/<id>` (linked from the batch record's "Lot" field).
- No CI is configured on the repo — there are no CI checks to wait on.
- Record the browser walkthrough and annotate each test_start/assertion; restore with `npm run db:reset`.

## Devin Secrets Needed
None — fully local SQLite app.
