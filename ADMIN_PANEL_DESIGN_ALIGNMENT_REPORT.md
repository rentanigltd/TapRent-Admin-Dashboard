# TapRent — Admin Panel Design System Alignment Report

**Date:** 2026-12-03  
**Reference Source of Truth:** `/Users/macbook/devs/renta-landing-page`  
**Target Application:** `/Users/macbook/devs/renta-admin`  
**Scope:** Visual design system alignment, token consolidation, responsive shell refinement, and brand asset unification without altering business logic, routes, RBAC, or API contracts.

---

## 1. Landing-Page Design System Identified

Inspected directly from `renta-landing-page` (`app/globals.css`, `app/layout.tsx`, `src/components/layout/navbar.tsx`, `src/components/layout/footer.tsx`, `src/components/properties/property-filters.tsx`, `src/components/properties/property-card.tsx`, `src/components/ui/states.tsx`, and `public/brand/`):

| Category | Landing Page Specification |
| --- | --- |
| **Brand Greens** | Primary `#1A5C3A` (`brand`), Dark `#0F3D26` (`brand-dark`), Deep `#072918` (`brand-deep`), Light `#E8F5ED` (`brand-light`), Pale `#F2F9F5` (`brand-pale`) |
| **Brand Gold Accent** | Gold `#C99A06` (`accent`), Hover `#E5B80B` (`accent-hover`), Pale `#FFF8E8` (`accent-pale`), Dark `#9A7504` (`accent-dark`) |
| **Warm Neutral Surfaces** | Canvas `#F7F8F6` (`canvas`), Card `#FFFFFF` (`card`), Subtle `#F3F4F2` (`subtle`), Muted `#ECEEEB` (`muted`) |
| **Borders** | Hairline `#E6E8E6` (`hairline`), Input Border `#D4D8D4` (`input-border`) |
| **Ink Hierarchy** | Primary `#1A1A1A` (`ink`), Charcoal `#2C2C2C` (`charcoal`), Slate `#4A4A4A` (`slate`), Ash `#6B6B6B` (`ash`), Silver `#9A9A9A` (`silver`) |
| **Semantic Status** | Success `#059669` (`success`), Warning `#D97706` (`warning`), Error `#B91C1C` (`error`), Error BG `#FEF2F2` (`error-bg`) |
| **Typography** | `Poppins` (`400`, `500`, `600`, `700`) via `next/font/google` (`--font-poppins` mapped to `--font-sans`), `tracking-tight` headings, uppercase `tracking-wider` section labels |
| **Brand Mark** | Official TapRent logo at `/public/brand/app-logo.jpg` (`rounded-lg object-cover ring-1`) |
| **Radii & Elevation** | `rounded-2xl` cards and modals, `rounded-xl` buttons and inputs, `rounded-full` status pills, subtle hairline borders (`border-hairline`) and light elevation (`shadow-xs` / `shadow-sm`) |
| **Accessibility & Motion** | Global `:focus-visible` (`2px solid #1A5C3A`, `offset 2px`) and `@media (prefers-reduced-motion: reduce)` |

---

## 2. Design Tokens Reused or Established

- **CSS Custom Properties & Tailwind v4 `@theme inline` (`src/app/globals.css`):**
  - Adopted the exact landing-page `:root` variables and `@theme inline` color tokens (`brand`, `brand-dark`, `brand-deep`, `brand-light`, `brand-pale`, `accent`, `accent-hover`, `accent-pale`, `accent-dark`, `canvas`, `card`, `subtle`, `muted`, `hairline`, `input-border`, `ink`, `charcoal`, `slate`, `ash`, `silver`, `success`, `warning`, `error`, `error-bg`).
  - Removed the legacy Next.js starter `prefers-color-scheme: dark` override and `Arial, Helvetica, sans-serif` fallback.
  - Added reusable dashboard primitives (`.tr-card`, `.tr-input`, `.tr-btn-primary`, `.tr-btn-secondary`) so cards, form controls, and buttons stay uniform without introducing external UI dependencies.
  - Added landing-page `:focus-visible` and `prefers-reduced-motion` accessibility rules.
- **Typography (`src/app/layout.tsx`):**
  - Replaced `Geist` sans with `Poppins` (`400`, `500`, `600`, `700`, `--font-poppins`) to match the landing page.
  - Retained `Geist_Mono` (`--font-geist-mono`) strictly for monospace identifiers, OTP inputs, IP addresses, and ledger references.
- **Brand Assets (`public/brand/app-logo.jpg`):**
  - Copied the official TapRent brand mark from `renta-landing-page/public/brand/app-logo.jpg` into `renta-admin/public/brand/app-logo.jpg`.

---

## 3. Admin Components Refined

- **Application Shell & Navigation:**
  - `Sidebar`: Unified with TapRent logo (`/brand/app-logo.jpg`), `bg-brand-dark` / `bg-brand-deep` hierarchy, `bg-brand` active state with subtle ring, gold accent badge (`bg-accent-pale text-accent-dark`) for pending KYC count, section eyebrow labels, and a responsive slide-over drawer for `< lg` screens with `Escape` key and backdrop dismiss.
  - `Header`: Aligned with landing-page `Navbar` (`bg-card/95 backdrop-blur-md border-b border-hairline`), `tr-input` search field, `tr-btn-secondary` refresh action, `bg-brand-pale` API health pill, and mobile drawer trigger button.
  - `src/app/page.tsx`: Migrated canvas from `#F8FAFC` to `bg-canvas`, added responsive padding (`p-4 sm:p-6 lg:p-8`) and `max-w-[1600px]` container, wired mobile navigation drawer state, and aligned verification banner and header actions to brand/accent tokens.
- **Auth, Verification & Error Boundaries:**
  - `src/app/login/page.tsx`, `src/app/verify-otp/page.tsx`, `src/app/signup/page.tsx`, `src/app/error.tsx`, `src/components/admin/AdminSessionBoundary.tsx`: Unified around `bg-brand-deep` backdrop, `bg-card` rounded-2xl surface, official `/brand/app-logo.jpg` mark, `tr-input` / `tr-btn-primary` controls, and corrected remaining `"RENTA"`/`"Renta"` copy to `"TapRent"`.
- **Dashboard Metrics, Tables, Filters, Modals & Role Workspaces:**
  - `StatCard`, `StatsGrid`, `Toast`, `PaginationBar`, `UserFiltersBar`, `AuditLogsView`: Upgraded to `tr-card`, `tr-input`, `tr-btn-secondary`, warm stone/sage surfaces, brand forest green and gold accents, and improved mobile wrapping.
  - All 20 remaining Admin, Finance, and Legal views (`UserManagementTable`, `UserDetailDrawer`, `UserActionModal`, `KycReviewModal`, `KycVerificationQueue`, `BillingManagementView`, `FeeSettingsView`, `ServiceProviderApprovalsView`, `ModerationHubView`, `SystemLedgerView`, `PushBroadcastView`, `InspectionSlotsForm`, `OnboardStaffView`, `ChangePasswordView`, `FinanceOverviewView`, `FinanceWalletsView`, `FinanceTransactionsView`, `AccountantProfileView`, `LegalReviewQueueView`, `LegalProfileView`): Replaced all cool blue-gray `slate-*` surfaces/borders/inks and hardcoded `#0F3D26`/`#1A5C3A` hexes with TapRent semantic design tokens and `bg-brand-deep/50` modal/drawer overlays.

---

## 4. Files Changed

- **Added:**
  - `public/brand/app-logo.jpg`
  - `ADMIN_PANEL_DESIGN_ALIGNMENT_REPORT.md`
- **Modified (36 files):**
  - `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/login/page.tsx`, `src/app/signup/page.tsx`, `src/app/verify-otp/page.tsx`, `src/app/error.tsx`
  - `src/components/admin/AdminSessionBoundary.tsx`, `AuditLogsView.tsx`, `BillingManagementView.tsx`, `ChangePasswordView.tsx`, `FeeSettingsView.tsx`, `Header.tsx`, `InspectionSlotsForm.tsx`, `KycReviewModal.tsx`, `KycVerificationQueue.tsx`, `ModerationHubView.tsx`, `OnboardStaffView.tsx`, `PaginationBar.tsx`, `PushBroadcastView.tsx`, `ServiceProviderApprovalsView.tsx`, `Sidebar.tsx`, `StatCard.tsx`, `StatsGrid.tsx`, `SystemLedgerView.tsx`, `Toast.tsx`, `UserActionModal.tsx`, `UserDetailDrawer.tsx`, `UserFiltersBar.tsx`, `UserManagementTable.tsx`
  - `src/components/finance/AccountantProfileView.tsx`, `FinanceOverviewView.tsx`, `FinanceTransactionsView.tsx`, `FinanceWalletsView.tsx`
  - `src/components/legal/LegalProfileView.tsx`, `LegalReviewQueueView.tsx`

---

## 5. Functionality Preserved

- All routes (`/`, `/login`, `/signup`, `/verify-otp`, `/api/v1/*`) remain unchanged.
- Fail-closed multi-role authentication (`admin`, `accountant`, `legal_practitioner`), session renewal, token rotation, and `AdminSessionBoundary` behavior remain intact (verified by 54/54 session tests).
- All TanStack Query hooks (`useAdminApi`, `useFinanceApi`, `useLegalApi`), API proxy routes, pagination, search/filter state, CSV exports, and CRUD mutations are untouched.
- No mock data was introduced and no new npm dependencies were added.

---

## 6. Responsive Improvements

- Added a collapsible mobile/tablet navigation drawer (`< lg`) in `Sidebar` triggered by a menu button in `Header`, with backdrop click and `Escape` key dismissal.
- Converted fixed desktop `p-8` workspace padding to responsive `p-4 sm:p-6 lg:p-8` with `max-w-[1600px] mx-auto`.
- Improved `StatsGrid` breakpoints (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`), `Header` compact mobile controls, `AuditLogsView` row stacking on narrow screens, and `Toast` mobile viewport clamping (`w-[calc(100vw-2rem)] sm:w-auto`).
- Preserved horizontal scroll wrappers (`overflow-x-auto`) on administrative data tables so dense columns remain usable on smaller screens.

---

## 7. Verification Results

| Check | Status | Details |
| --- | --- | --- |
| TypeScript (`npx tsc --noEmit`) | **PASS** | 0 type errors across the entire project |
| Session & RBAC Tests (`npm run test:session`) | **PASS** | 54/54 tests passed (including `AdminSessionBoundary` SSR & multi-role auth) |
| Lint (`npm run lint`) | **PASS** | 0 errors (1 intentional `@next/next/no-img-element` warning in `AdminSessionBoundary.tsx` to preserve Node `renderToStaticMarkup` unit test compatibility) |
| Production Build (`npx next build --webpack`) | **PASS** | Compiled cleanly; all 9/9 static and dynamic routes built with exit code 0 |
| Git Diff Hygiene (`git diff --check`) | **PASS** | No whitespace or conflict-marker issues |
| Live Interactive Visual QA (Desktop / Tablet / Mobile in Browser) | **PENDING** | Build and static/unit checks verified; manual visual inspection across breakpoints recommended on running dev/staging server |

---

## 8. Remaining Inconsistencies

- **Role & Status Badge Palette Variety:** A few multi-category badges (e.g., distinct user roles in `UserManagementTable` such as `purple`, `teal`, `rose`, `blue`, `indigo`) intentionally retain distinct hues for rapid administrative scannability across 7 user roles; these can be further muted into neutral/brand-tinted chips if an even more minimal palette is preferred.
- **Native `<img>` in `AdminSessionBoundary.tsx`:** Intentionally kept as a standard `<img>` rather than `next/image` so Node-based `renderToStaticMarkup` tests in `tests/admin-session.test.cjs` execute without a Next.js image loader.
- **No Unrelated Backend/Dependency Changes:** `next.config.ts` and `package.json` were intentionally left untouched.

