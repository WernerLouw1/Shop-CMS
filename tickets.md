# Retail Operations Portal — Cursor implementation backlog

## Objective and working agreement
Extend the existing working Product Management Portal into a senior frontend engineering interview proof of concept. Demonstrate reusable design-system components, live AWS-backed metrics, polling, measurable React rendering improvements, accessible forms and testing. Do not rebuild the existing application. All retail data is fictional.

Time budget: 390 minutes implementation + 30 minutes contingency. Estimates are targets, not guarantees. Work one ticket at a time in order. Before editing, inspect the repository, installed versions, package manager, existing conventions and scripts. Reuse working code. Report files changed, commands run, actual test results, blockers and trade-offs after each ticket. Do not claim tests passed unless executed. Do not fabricate profiling results. Ask before provisioning paid cloud resources or changing credentials. Never commit secrets. Keep changes small and reviewable. Use pnpm if already used by the project.

Assumption: existing app uses Next.js App Router, React and TypeScript. If it is Vite or another framework, retain it and use a separate server-side endpoint rather than exposing AWS credentials; report the deviation before proceeding. Use existing Tailwind and Storybook versions, not arbitrary upgrades.

## Schedule
| Ticket | Task | Minutes | Elapsed deadline |
|---|---|---:|---|
| RET-001 | Architecture and dependencies | 15 | 00:15 |
| RET-002 | Design tokens | 15 | 00:30 |
| RET-003 | DynamoDB | 25 | 00:55 |
| RET-004 | Lambda and scheduler | 35 | 01:30 |
| RET-005 | Metrics API | 25 | 01:55 |
| RET-006 | Polling | 25 | 02:20 |
| RET-007 | Charts | 40 | 03:00 |
| RET-008 | Polling controls | 25 | 03:25 |
| RET-009 | Performance baseline | 20 | 03:45 |
| RET-010 | Profile and optimise | 45 | 04:30 |
| RET-011 | Storybook and MSW | 30 | 05:00 |
| RET-012 | Tests and accessibility | 30 | 05:30 |
| RET-013 | Forms | 20 | 05:50 |
| RET-014 | ADRs and rehearsal | 40 | 06:30 |
| Buffer | Fixes | 30 | 07:00 |

## RET-001 — Architecture and dependencies (15 min, critical)
**Story:** As a developer, I need a consistent architecture separating reusable UI, domain logic and server access.

- Inspect existing app and run its available baseline checks. Install only missing dependencies: `@tanstack/react-query`, `recharts`, `@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`, `react-hook-form`, `@hookform/resolvers`, `zod`.
- Retain strict TypeScript, ESLint and existing working functionality. Use kebab-case files, named internal exports and consistent public entry points.
- Use Atomic Design for shared UI and feature-based folders for domain code. Avoid unnecessary abstractions.

```text
src/
  app/api/dashboard/metrics/route.ts
  components/{atoms,molecules,organisms}/
  features/dashboard/{components,hooks,schemas,services,utils}/
  features/products/
  lib/aws/
  providers/
  mocks/
  styles/tokens/
  hooks/
  utils/
```

Complex component convention: `component-name.tsx` (logic), `component-name-view.tsx` (presentation), `component-name.stories.tsx`, `component-name.test.tsx` (pure logic where needed), `properties.ts`, `messages.ts`, `index.ts`, `partials/` (only when useful). Simple atoms need no separate view. Keep components focused; review files over roughly 150 lines rather than splitting mechanically.

**Acceptance:** Existing app works; dependencies resolve; typecheck and lint pass or existing failures are documented; shared UI does not import feature modules.
**Explain:** Atomic Design versus feature-only architecture; separation of concerns and co-location.

## RET-002 — Design tokens and Tailwind (15 min, high)
- Create or extend `styles/tokens/{primitives,semantic,components,index}.css`.
- Primitive tokens hold raw colours, spacing, typography and radius. Semantic tokens reference primitives (`--color-primary`, `--color-surface`, `--color-text-primary`, `--color-error`, `--color-chart-sales`, `--color-chart-inventory`). Component tokens reference semantic values where useful (`--button-primary-background`, `--chart-sales-stroke`).
- Integrate with installed Tailwind version: v4 CSS-first theme mapping or v3 config. Import same tokens in app and Storybook. Charts must use CSS variables rather than hardcoded colours.
- Preserve current visual design; check contrast and visible focus.
**Acceptance:** Changing one primitive propagates to relevant UI and chart; new UI uses semantic utilities; Storybook uses same styles.
**Explain:** Token layers, Figma handoff, theming, trade-off of extra indirection.

## RET-003 — DynamoDB table and seed data (25 min, critical)
**Depends:** RET-001.
- Prepare instructions or scripts to create `retail-dashboard-metrics` in selected AWS region. On-demand capacity; string partition key `pk`, string sort key `sk`, TTL attribute `expiresAt` (epoch seconds).
- Sales item: `pk=METRIC#SALES`, `sk=ISO UTC timestamp`, `revenue`, `transactions`, `unitsSold`, `expiresAt`.
- Inventory item: `pk=METRIC#INVENTORY`, `sk=ISO UTC timestamp`, `categories: [{name,quantity}]`, `expiresAt`.
- Seed 30 chronological sales points and one inventory snapshot using a script; use dynamic timestamps and TTL. Query by partition and sort key, not Scan. Use fictional values.
- Use AWS profile/temporary credentials locally. Document region/table environment variables and required permissions. No public credentials.
**Acceptance:** Table and seed data verified if AWS access is available; latest records retrieved by Query; no Scan; mock fallback available if blocked.
**Explain:** DynamoDB vs RDS, access-pattern-first modelling, on-demand capacity, TTL is asynchronous, partition hot spots at larger scale.

## RET-004 — Lambda and EventBridge (35 min, critical)
**Depends:** RET-003.
- Create Node.js Lambda `retail-metrics-generator` using AWS SDK v3. Generate sales every invocation and inventory approximately every fifth minute using UTC minute buckets. Use stable timestamp keys per scheduled bucket to avoid duplicate records on retry. Support explicit manual demo invocation.
- Write records with dynamic TTL, log success/failure to CloudWatch, surface errors for monitoring.
- Configure EventBridge Scheduler every minute with flexible time window off for demo; schedule is not guaranteed to execute at an exact second. Use restricted scheduler invocation role and Lambda execution role scoped to table writes plus logs.
- Document manual invocation and how to disable scheduler/delete resources. If time or permissions block scheduling, use manual invocation and report it.
**Acceptance:** Manual invocation writes valid sales; inventory changes less frequently; scheduler verified if provisioned; CloudWatch logs visible; least privilege; cleanup instructions.
**Explain:** Serverless vs persistent EC2, asynchronous scheduling, idempotency, costs and monitoring.

## RET-005 — Secure metrics API (25 min, critical)
**Depends:** RET-003.
- Implement `GET /api/dashboard/metrics` via Next.js Route Handler (Node runtime). Keep SDK in server-only module `lib/aws/dynamodb.ts` and data access in `features/dashboard/services/dashboard.server.ts`.
- Query latest 30 sales records and latest inventory snapshot concurrently with `Promise.all`; descending query then reverse sales for chart order. Map DynamoDB attributes to API contract. No Scan.
- Define Zod schema and infer TypeScript types. Contract: `{sales: [{timestamp: ISO string, revenue: nonnegative number, transactions: nonnegative integer, unitsSold: nonnegative integer}], inventory: [{category: string, quantity: nonnegative integer}], lastUpdated: ISO string or null}`. Timestamp represents underlying data, not request time. Empty datasets valid.
- Validate mapped response; return sanitised errors with appropriate status. Set `Cache-Control: no-store`; ensure route is not statically cached. Use AWS credential provider chain; no `NEXT_PUBLIC_` secrets. Keep demo endpoint local/private unless authentication and rate limiting are added.
- Provide deterministic mock data mode through server-side configuration, clearly labelled in UI. Never silently substitute mock data for failed AWS requests.
**Acceptance:** Valid JSON from AWS or explicit mock mode; chronological sales; error and empty states; no credentials in client bundle; fresh fetches.
**Explain:** Runtime validation vs TypeScript, server/client boundaries, authentication limitation of demo.

## RET-006 — TanStack Query polling (25 min, critical)
**Depends:** RET-005.
- Stable QueryClient provider. Shared key `['dashboard','metrics']`. Client fetch service accepts AbortSignal, checks HTTP status and parses Zod response.
- Implement one active polling observer, default 5 seconds; other observers use same key/query function and `refetchInterval: false`. Stable selectors `selectSales` and `selectInventory`. Keep structural sharing enabled. Do not subscribe charts to unrelated fetch status or timestamps.
- Configure retry (2), staleTime (~4s), background interval false, refetch on focus false. Disable other automatic refetch triggers if needed to meet pause semantics. Pause stops scheduled polling, not necessarily an already in-flight request; manual refresh remains available. Ensure interval settings do not recreate QueryClient.
- Keep last successful data during background refresh and recoverable failures. Separate initial loading from refetch. Use `dataUpdatedAt` for last successful fetch and payload timestamp for data age.
**Acceptance:** Network tab shows one intended polling cadence; interval changes work; pause/resume and manual refresh work; background polling stops; retry/cancellation supported; selectors share cache.
**Explain:** Server state vs Redux/client state; request deduplication vs polling timers; polling vs SSE/WebSocket; production interval should match data freshness.

## RET-007 — Reusable charts (40 min, critical)
**Depends:** RET-002, RET-006.
- Build generic `components/organisms/{line-chart,bar-chart}` with typed data/series, labels, formatter, token-based colour and responsive container. No domain logic or query imports. Use Recharts.
- Build feature adapters `live-sales-chart` and `inventory-chart` under dashboard components, separating logic and view where useful. Sales revenue over time (ZAR via Intl.NumberFormat en-ZA); inventory quantities per category.
- Support initial loading, empty, error, populated, stale and background refresh states. Keep chart visible while refetching. Provide accessible text summary and expandable data table alternative. Ensure responsive container has explicit usable height.
- Use stable series/configuration where appropriate. Disable animations for controlled profiling comparisons.
**Acceptance:** Both charts display valid data; responsive; token colours; currency formatting; accessible alternative; generic components reusable without AWS.
**Explain:** Recharts vs alternatives; domain adapters vs generic visualisation; accessibility limitations of SVG charts.

## RET-008 — Polling controller and connection status (25 min, high)
**Depends:** RET-006.
- Build controlled `polling-controller` and `connection-status` molecules, co-located stories/types/messages.
- Props: interval, isPaused, isFetching, lastUpdated, onIntervalChange, onPauseChange, onRefresh. No direct TanStack Query dependency in shared components.
- Interval options 5/10/30/60 seconds, pause/resume, manual refresh, last successful fetch and source data age. Distinguish connected, refreshing, retrying, disconnected, paused and stale. Derive state from query results; do not claim connectivity from a successful browser online event alone.
- Text plus colour, accessible icon buttons, keyboard controls, restrained live announcements (not every tick).
**Acceptance:** Controls affect real requests; manual refresh works while paused; errors retain previous data; stale status reflects source age; reusable controlled component.
**Explain:** Controlled components, status modelling, separation of UI from query implementation.

## RET-009 — Performance baseline (20 min, critical)
**Depends:** RET-007.
- Create `/performance` route with baseline/optimised switch. Label baseline intentionally unoptimised educational example.
- Create deterministic local replay fixture: sales changes every 2 seconds; inventory changes only at known steps. Reset fixture to identical starting state for each run. Use equivalent datasets, chart sizes and animation settings in both implementations. Keep live AWS dashboard separate.
- Baseline parent subscribes to full metrics and passes data to non-memoised chart views. Demonstrate realistic broad subscriptions, unstable object props or repeated transformations. Do not add artificial blocking loops.
- Record baseline before optimisation; use React DevTools Profiler, enable render reasons where supported. Capture ten updates after initial mount.
**Acceptance:** Both charts visible; baseline shows unchanged inventory rendering on sales updates if reproduced; recording saved; fixture repeatable.
**Explain:** React render vs DOM commit, broad state subscriptions, why measuring first matters.

## RET-010 — Profile and optimise (45 min, critical)
**Depends:** RET-009.
- 10 min: inspect baseline flamegraph/ranked view, commit durations and render reasons. Record actual observations.
- 20 min: isolate subscriptions into chart adapters using stable selectors and shared cache; polling observer separate from chart tree. Avoid passing changing polling metadata to chart views. Apply React.memo only if measured useful; useMemo for expensive transformations, useCallback only when reference stability matters. Localise state; keep stable config constants. Ensure unchanged inventory references are preserved by structural sharing.
- 15 min: repeat identical ten-update workload, same build/browser/CPU settings and chart animations. Development Strict Mode can affect counts; compare like-for-like and document conditions. Save profiler exports/screenshots manually if Cursor cannot access browser extension.
- Write `docs/performance/dashboard-profiling.md`: workload, environment, baseline and optimised render counts, average commit duration, observations, trade-offs, limitations. Calculate reduction `(before-after)/before*100` only when before > 0. Report actual results even if no improvement. Do not equate React render duration with end-to-end latency or Core Web Vitals.
**Acceptance:** Both implementations retained; actual before/after evidence recorded or explicitly marked pending manual profiling; unchanged chart renders reduced where possible; rationale for each optimisation.
**Explain:** Selective subscriptions, structural sharing, memoisation cost, profiler evidence and limitations.

## RET-011 — Storybook and MSW (30 min, high)
**Depends:** RET-007, RET-008.
- Reuse existing Storybook setup; initialise compatible framework only if absent. Install `msw` and `msw-storybook-addon` if needed; generate worker in public directory and configure Storybook loader. Use same tokens and isolated QueryClient per story as appropriate.
- Co-locate stories; shared fixtures under `src/mocks/fixtures/`, handlers under `src/mocks/handlers.ts`. Use MSW for success, delayed response and HTTP 500, no AWS needed.
- Required stories: LineChart and BarChart (populated/empty/loading/error as applicable); PollingController (active/paused/refreshing); ConnectionStatus (connected/retrying/disconnected/stale); feature charts (success/delay/error).
- Autodocs, controls, accessible descriptions, at least one meaningful play interaction test for pause/resume or interval selection. Configure accessibility addon compatible with installed version.
**Acceptance:** Storybook starts; shared styles; stories render without AWS; interaction test executed; accessibility addon available.
**Explain:** Living documentation, network-level mocking vs hook mocking, isolated component contracts.

## RET-012 — Automated testing and accessibility (30 min, high)
**Depends:** RET-011.
- Vitest: valid/invalid API schema, negative quantity rejection, sales transformation, currency formatter. Co-locate pure logic tests.
- Storybook play: interval selection and pause/resume, keyboard interaction. Avoid duplicating same behaviour in Vitest.
- Playwright: dashboard displays mocked API data; error scenario if time allows. Use route interception or deterministic mock mode; tests must not depend on AWS availability. Prefer role/name locators, no arbitrary sleeps.
- Check keyboard navigation, visible focus, labels, chart data alternative, colour contrast, status announcements and responsive reflow. Target WCAG 2.2 AA; automated checks alone do not certify compliance.
- Run actual available lint, typecheck, unit, Storybook and E2E commands. Document failures and missing tooling.
**Acceptance:** Critical unit tests and one interaction test pass; at least one E2E scenario runs; accessibility checks and manual checklist recorded; no fabricated results.
**Explain:** Test layers, avoiding duplication, stable E2E tests, automated accessibility limitations.

## RET-013 — React Hook Form and Zod (20 min, high)
**Depends:** Existing product form.
- Enhance existing create/edit form, not a new page. Use `useForm` with `zodResolver`; infer types from schema. Validate name, SKU, cost/selling price, nonnegative integer stock and minimum stock. Cross-field validation: selling price >= cost price with error on selling price. Preserve existing fields.
- Native inputs use register; custom controlled inputs use Controller where needed. Convert numeric values explicitly; empty values must not silently become zero. Use `useWatch` for only relevant price fields to calculate margin (guard zero selling price).
- Associate errors with inputs, use accessible labels, prevent duplicate submission, preserve form data on server failure. Reuse create/edit form and validate on server if persisted.
**Acceptance:** Field and cross-field validation work; typed schema; accessible errors; submitting state; selective subscriptions; existing CRUD still works.
**Explain:** RHF vs controlled form-wide state, Zod runtime validation, useWatch and render isolation.

## RET-014 — ADRs, README and rehearsal (40 min, critical)
**Depends:** Previous tickets.
- Create concise ADRs under `docs/adr/`: 001 component architecture; 002 design tokens; 003 server state and polling; 004 AWS architecture; 005 rendering performance; 006 testing strategy (include RHF/Zod decision here or separate ADR if time permits).
- Each ADR: status (proposed/accepted as appropriate), context, decision drivers, options, decision, rationale, positive/negative consequences, validation evidence. Do not mark unimplemented decisions accepted without qualification.
- Alternatives: flat/feature-only UI; hardcoded CSS/CSS modules; Redux/manual polling/SWR; SSE/WebSockets; RDS/local JSON; EC2; parent subscriptions/memoisation alone; Formik/manual validation; E2E-only testing.
- README: setup, scripts, environment variable names (no values/secrets), architecture, AWS provisioning/cleanup, explicit mock mode, performance route, test commands, known limitations. Add actual profiler evidence or manual steps pending completion.
- Rehearse 15 minutes: architecture 2m; tokens/Storybook 2m; AWS 2m; polling/network/error recovery 2m; profiling 4m; forms/tests 2m; ADRs 1m.
**Acceptance:** Decisions and trade-offs documented; README reproducible; mock mode works; no secrets committed; actual evidence available; demo rehearsed manually.

## Scope and fallback rules
Protect two charts, shared polling, deterministic before/after profiling, tokens and core Storybook stories. If AWS setup exceeds its timebox, switch to explicit mock mode and return later; never expose credentials. Drop scheduler automation first, then extra stories/E2E tests, then consolidate ADRs. Do not add authentication, new pages beyond performance demo, WebSockets, virtualisation, separate backend or deployment pipelines unless required by existing architecture. Disable scheduler and clean up AWS resources after interview to avoid charges.

## Final definition of done
- Existing product CRUD remains functional.
- Two charts with different update frequencies and controlled polling.
- Secure server-side AWS integration or explicitly labelled fallback with blockers documented.
- Reusable token-driven components and Storybook examples.
- Repeatable profiling demonstration with real measurements, not invented metrics.
- RHF/Zod form and critical tests; actual check results documented.
- Clear ADRs and README; no secrets in repository.

## Cursor execution prompt
Read this backlog and inspect the repository. Implement RET-001 only, preserving existing functionality. Run relevant checks and report changes, actual results, decisions and blockers. Stop after the ticket for my review. For subsequent tickets, follow the same process. Do not silently expand scope or provision cloud resources without approval.
