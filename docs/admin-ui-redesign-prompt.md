# Prompt: redesign the admin (backend) dashboard so it looks professional and organised

Role: senior product designer and front-end engineer. Project: Amsta Clean (Next.js 16 App Router, server components, Tailwind v4 with the tokens in `app/globals.css`, lucide-react, Fraunces and Inter). Work in the existing code. Do not change the business model, the data, the permissions or the server actions. This is a look, layout and flow task. Keep the TEST MODE labels on payment screens.

## What is wrong today (from the current code)
- One long page (`app/admin/page.tsx`) with four tabs drawn as loose pill buttons, a Needs attention box, four large stat cards and then the list. Nothing tells the admin where they are.
- Lists are stacks of tall white cards that each contain a whole form (applications, requests). They are dense, repeat the same controls dozens of times, and cannot be scanned.
- Several button styles are mixed (rounded-full, rounded-lg, outline, filled) and several badge colours mean different things in different places.
- No search, no sorting, no pagination, no empty states with a next action, no loading states.
- The admin uses the public site header and footer, so it feels like a website page, not a back office.
- Customer, cleaner and request detail pages are separate screens with different layouts and no breadcrumbs.

## Goal
A calm, dense, consistent back office that a non-technical owner can use daily: see what needs doing, find any person or request in seconds, act in one or two clicks.

## Layout
1. App shell for everything under `/admin`: a fixed left sidebar (collapsing to a top bar with a menu on phones) and a content area with a page header (title, short description, primary action). No public marketing header or footer inside the admin.
2. Sidebar sections with icons: Overview, Requests, Customers, Cleaners (applications and approved), Payments, and at the bottom the signed-in admin with Sign out. Show a count badge only where action is needed (new applications, unanswered requests, overdue memberships).
3. Real routes instead of query-string tabs: `/admin`, `/admin/requests`, `/admin/customers`, `/admin/cleaners`, `/admin/payments`. Keep existing URLs working with redirects.
4. Breadcrumbs on detail pages (Customers > Emma de Boer) and a consistent detail layout: header with name, status badge and primary actions, then two columns (details and activity on the left, assignment, membership and payments on the right).

## Overview page
- One row of 4 compact KPI tiles (open requests, customers, cleaners approved, collected this month), small numbers with a one-line label, no giant type.
- "Needs attention" as a prioritised task list with counts and a single action per row.
- "Today and next 7 days": the upcoming cleanings as a compact schedule list (date, time, customer, cleaner, status).
- A short recent-activity list. Do not invent data: show only what exists in the database.

## Lists (Requests, Customers, Cleaners, Payments)
- Use tables on desktop (sticky header, row hover, sortable key columns, compact 44px rows) and stacked rows on phones. Never a stack of tall cards.
- Search box and filter chips above the table; filters shown as chips, with the active ones clearly marked and a "Clear filters" link.
- Status as one consistent badge component with a fixed colour meaning: neutral (new, draft), blue (in progress), amber (needs attention), green (done, paid, accepted), red (declined, failed, overdue).
- Row actions in a single menu or two small buttons. Inline editing moves into a slide-over panel or the detail page, not into every row.
- Pagination (25 per page) with the total count. Empty states say what to do next.
- Bulk actions are not needed.

## Design system (build once, reuse)
- Components: PageHeader, KpiTile, DataTable, StatusBadge, FilterChips, SearchInput, Button (primary, secondary, danger, ghost; sm and md), IconButton, Card, Section, EmptyState, Breadcrumbs, SlideOver, ConfirmDialog. Put them in `components/admin/`.
- Tokens: use the existing brand teal and ink colours. Neutral greys for surfaces (page #f6f8f9, card white, 1px borders), one radius scale (8px controls, 12px cards), one shadow, 4px spacing scale, a type scale (12, 14, 16, 20, 28). Body text 14px for density. Fraunces only for the page title.
- Light theme only is fine. Contrast AA, visible focus rings, 44px touch targets on phones, no layout shift, keyboard accessible menus and dialogs.

## Flows to tidy
- Assigning a cleaner: a single panel on the customer page showing the current regular and backup cleaner and a "Change" button that opens the suggested cleaners by distance. Show the same pattern on a request ("Reassign").
- Recording a payment, cancelling a membership, completing a cleaning: confirm dialogs with the amount and the consequence in plain words.
- Success and error messages as toasts, not a banner that pushes the page down.
- "View as customer" and "View as cleaner" stay, with the amber admin banner, and are reachable from the detail header.

## Constraints
- Server components for data, small client components only for menus, dialogs and filters. No new heavy libraries; lucide-react is fine.
- All existing server actions, access checks and tests keep working. Update the end-to-end tests that rely on old selectors.
- Works at 375px, 768px and 1280px. Screenshot each page at those widths and review them.

## Deliver in this order
1. The design tokens and shared components with a short style guide page at `/admin/styleguide` (admin only).
2. The app shell and the Overview page.
3. Requests and Customers lists and detail pages.
4. Cleaners (applications and approved, including Add a cleaner) and Payments.
5. Polish: empty states, toasts, loading skeletons, keyboard and contrast check.
Report what changed, show screenshots of before and after, list what was tested, and list anything left open.
