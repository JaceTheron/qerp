# QERP

An ERP scaffold for **biopharma single-use component & assembly manufacturing** — the kind of operation that builds gamma-sterilized single-use assemblies (buffer/media transfer sets, filtration manifolds, bioprocess bag assemblies) from components like tubing, connectors, sterilizing-grade filters, sensors and 2D/3D bags.

It is modeled after general-purpose ERPs (ERPNext and major closed competitors) but tailored to the traceability and quality demands of GMP single-use manufacturing: lot genealogy, batch records, QC dispositions and a 21 CFR Part 11-style audit trail.

## Modules

| Module | What it does |
| --- | --- |
| **Dashboard** | KPIs: open work orders, batches pending QA, quarantined lots, reorder alerts, open POs/SOs |
| **Inventory & Lots** | Components, raw materials and finished assemblies with lot-level on-hand, quarantine and genealogy |
| **Assemblies & BOM** | Bill of materials per assembly, rolled-up cost, and "buildable now" from on-hand components |
| **Work Orders** | Production of assemblies: status routing, component consumption (genealogy) and output lots |
| **Quality & Batch Records** | QC tests vs. specs, lot genealogy, and disposition (release / hold / reject) that cascades to lot status |
| **Procurement** | Purchase orders and the approved vendor list (AVL) with quality ratings |
| **Sales** | Customer sales orders for assemblies and components |
| **Audit Trail** | Immutable, time-stamped log of every state change |

## Tech stack

- **Next.js 14** (App Router, React Server Components + Server Actions)
- **TypeScript**
- **Tailwind CSS** + lightweight shadcn-style UI primitives
- **Prisma ORM** on **SQLite** (zero external services for local dev)

## Getting started

```bash
npm install
npm run db:reset   # create schema + load biopharma seed data
npm run dev        # http://localhost:3000
```

`npm install` runs `prisma generate` automatically. `db:reset` force-resets the
SQLite DB and seeds realistic sample data (suppliers, components, assemblies with
BOMs, lots, work orders with genealogy, batch records, POs, SOs and audit logs).

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (`prisma generate` + `next build`) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:push` | Push the Prisma schema to SQLite |
| `npm run db:seed` | Seed sample data |
| `npm run db:reset` | Force-reset schema + reseed |

## Data model

Core entities and relationships (see `prisma/schema.prisma`):

- **Item** — unified part catalog (`COMPONENT`, `RAW_MATERIAL`, `SUBASSEMBLY`, `ASSEMBLY`, `CONSUMABLE`) with single-use / sterile / sterilization attributes.
- **BomLine** — parent Item → component Item with quantity (bill of materials).
- **Lot** — lot/batch of an Item with quantity, status and genealogy links (`producedByWorkOrder`, `consumedIn`).
- **WorkOrder** / **WorkOrderConsumption** — production orders, the component lots they consume, and the lots they produce.
- **BatchRecord** / **QualityCheck** — QA record per work order/lot with test results and disposition.
- **PurchaseOrder** / **PurchaseOrderLine**, **SalesOrder** / **SalesOrderLine**, **Supplier**, **Customer**.
- **AuditLog** — append-only audit trail.

> Note: SQLite does not support Prisma enums, so status/type fields are `String`s
> validated against constants in `src/lib/constants.ts`. Swapping the datasource to
> PostgreSQL and promoting these to real enums is a natural next step for production.

## Roadmap ideas

- Create/edit forms for all entities (currently read-heavy with work-order status
  and batch disposition actions wired via server actions).
- Auth + electronic signatures for full 21 CFR Part 11 compliance.
- MRP: net requirements planning from sales orders → work orders → purchase orders.
- Move to PostgreSQL with native enums and multi-level BOM explosion.
