# Retail Operations Portal — Cursor implementation backlog

## Objective and working agreement
Extend the existing working Product Management Portal into a senior frontend engineering interview proof of concept. Demonstrate reusable design-system components, live AWS-backed metrics, polling, measurable React rendering improvements, accessible forms and testing. Do not rebuild the existing application. All retail data is fictional.

Time budget: 390 minutes implementation + 30 minutes contingency. Estimates are targets, not guarantees. Work one ticket at a time in order. Before editing, inspect the repository, installed versions, package manager, existing conventions and scripts. Reuse working code. Report files changed, commands run, actual test results, blockers and trade-offs after each ticket. Do not claim tests passed unless executed. Do not fabricate profiling results. Real AWS is approved for the resources named in RET-003 and RET-004 only: one DynamoDB table, one writer Lambda, one EventBridge Scheduler schedule, the two IAM roles those need, and that Lambda's CloudWatch log group. Do not create API Gateway, a public endpoint, or any other service. Ask before changing credentials or adding further resources. Never commit secrets. Keep changes small and reviewable. Use pnpm if already used by the project.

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

AWS work follows RET-003, then RET-004, then RET-005. The table must exist before the writer, and the writer must be publishing before the dashboard reads it. RET-001 and RET-002 are already done.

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

## RET-003 — Real DynamoDB table and seed (25 min, critical)
**Depends:** RET-001. Do this before any Lambda, schedule, or API.
The live dashboard uses this table. Do not treat a local mock as a successful result.

1. Confirm the AWS CLI identity with `aws sts get-caller-identity`. Stop if there is no identity. Record the account and chosen region in the ticket report only, not in git.
2. Add `.env.example` names only: `AWS_PROFILE`, `AWS_REGION`, `RETAIL_METRICS_TABLE=retail-dashboard-metrics`. Real values stay in gitignored `.env` or the shell. No access keys in the repository.
3. Create `scripts/aws/create-table.mjs` using the installed AWS SDK v3. Create `retail-dashboard-metrics` only when it is absent. On-demand capacity. String partition key `pk`, string sort key `sk`. Wait until the table is `ACTIVE`.
4. Enable TTL on `expiresAt` (epoch seconds) and wait until TTL status is enabled.
5. Create `scripts/aws/seed-metrics.mjs`. Write 30 fictional sales items and one inventory snapshot with `BatchWriteItem` or `PutItem`. Sales: `pk=METRIC#SALES`, `sk` an ISO UTC timestamp one minute apart ending at the current minute, plus `revenue`, `transactions`, `unitsSold`, `expiresAt`. Inventory: `pk=METRIC#INVENTORY`, `sk` the latest ISO UTC timestamp, `categories: [{name, quantity}]`, `expiresAt`. Set `expiresAt` to seven days ahead.
6. Create `scripts/aws/query-metrics.mjs`. Read the latest 30 sales with `Query`, `ScanIndexForward=false`, `Limit=30`, then reverse them for chronological order. Read the latest inventory with `Query`, `Limit=1`. No `Scan`.
7. Run create, seed, and query against the real account. The report must show the table status, TTL status, 30 sales keys, and one inventory key.
8. Document the local profile's actions on this table ARN only: `dynamodb:CreateTable`, `DescribeTable`, `UpdateTimeToLive`, `DescribeTimeToLive`, `PutItem`, `BatchWriteItem`, `Query`.

**Acceptance:** The real table is `ACTIVE`, TTL is enabled, seed data is readable by `Query`, and the report contains the command output. No `Scan`, no credentials in the repo, no mock substituted for a failed call.
**Explain:** DynamoDB vs RDS, access-pattern-first modelling, on-demand capacity, TTL is asynchronous, partition hot spots at larger scale.

## RET-004 — Real Lambda, IAM, and EventBridge (35 min, critical)
**Depends:** RET-003. Start only after the seed query has succeeded.
These resources are created in the account. A manual invoke is the checkpoint before the schedule, not a replacement for it.

1. Add the handler at `infra/lambda/retail-metrics-generator/index.mjs`. On each invoke, compute the current UTC minute bucket `YYYY-MM-DDTHH:mm:00.000Z` and `PutItem` one sales record with `pk=METRIC#SALES` and that bucket as `sk`, so a retry overwrites the same item. `PutItem` inventory with `pk=METRIC#INVENTORY` and the same `sk` only when the UTC minute modulo 5 is 0. Use fictional numbers and `expiresAt` seven days ahead. A manual event `{ "manual": true }` uses the same bucket. Log the keys written and any error to stdout.
2. Create IAM role `retail-metrics-generator-role`, trusted by `lambda.amazonaws.com`. Inline policy: `dynamodb:PutItem` on this table ARN only, and `logs:CreateLogGroup`, `logs:CreateLogStream`, `logs:PutLogEvents` on `/aws/lambda/retail-metrics-generator` only.
3. Create or update Lambda `retail-metrics-generator` on Node.js 22, timeout 10 seconds, memory 128 MB. Pass `RETAIL_METRICS_TABLE`. Do not set access keys in the function environment.
4. Invoke the function manually. Query `METRIC#SALES` and show the new minute key. Quote the matching CloudWatch log line.
5. Create IAM role `retail-metrics-scheduler-role`, trusted by `scheduler.amazonaws.com`. Inline policy: `lambda:InvokeFunction` on this function ARN only.
6. Create schedule `retail-metrics-every-minute` at `rate(1 minute)` with flexible time window off. Target the function with the scheduler role.
7. Wait for one invocation that was not the manual call. Query again and quote the new CloudWatch line. Inventory must change on a 5-minute bucket, not on every sales write.
8. Document cleanup in this order: disable the schedule, delete the schedule, delete the scheduler role, delete the function, delete the Lambda role, delete the table.

**Acceptance:** Manual invoke writes a valid sales item; the schedule writes a later item without a manual call; CloudWatch shows both; inventory is less frequent; both roles are limited to the actions above; cleanup is documented.
**Explain:** Serverless vs persistent EC2, asynchronous scheduling, idempotency, costs and monitoring.

## RET-005 — Real metrics read API (25 min, critical)
**Depends:** RET-004. The endpoint reads the table the scheduler is writing.
The app is Vite, not Next.js. Keep Vite. Add a same-origin Node endpoint in the Vite dev and preview servers. Do not add API Gateway or any browser-side AWS client.

1. Implement `GET /api/dashboard/metrics` in Vite server middleware. Keep the SDK in `src/lib/aws/dynamodb.ts` and the queries in `src/features/dashboard/services/dashboard.server.ts`. Neither module may be imported by client code.
2. Query the latest 30 sales records and the latest inventory snapshot with `Promise.all`. Query descending, then reverse sales into chronological order. Map attributes to the response. No `Scan`.
3. Validate with Zod and infer the TypeScript type. Contract: `{sales: [{timestamp: ISO string, revenue: nonnegative number, transactions: nonnegative integer, unitsSold: nonnegative integer}], inventory: [{category: string, quantity: nonnegative integer}], lastUpdated: ISO string or null}`. `lastUpdated` is the newest stored timestamp, not the request time. An empty table is a valid empty payload.
4. Return a sanitised error and the right status when AWS fails. Set `Cache-Control: no-store`. Use the default credential provider chain (`AWS_PROFILE`, `AWS_REGION`). No `VITE_` secrets.
5. Storybook and unit tests may use a local fixture later. `pnpm dev` calls the real table. A failed AWS request stays an error and is never replaced with fixture data.
6. Request the local endpoint and show 30 chronological sales points and one inventory snapshot whose keys match a `Query` of the live table.

**Acceptance:** The local response is valid JSON from the real table; sales are chronological; errors stay errors; the client bundle contains no AWS credentials; repeated requests are not cached.
**Explain:** Runtime validation vs TypeScript, server/client boundaries, why the demo stays on localhost instead of a public API.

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
Protect two charts, shared polling, deterministic before/after profiling, tokens and core Storybook stories. The live path is real DynamoDB, Lambda, EventBridge Scheduler, IAM, and CloudWatch, in that dependency order. If an AWS call fails, stop and report the error. Do not replace live data with a mock. Storybook and unit tests still use local fixtures. Drop extra stories and E2E tests before consolidating ADRs. Do not add authentication, API Gateway, new pages beyond the performance demo, WebSockets, virtualisation, or a deployment pipeline. The Vite server endpoint exists only so the browser never receives AWS credentials. Disable the scheduler and delete the AWS resources after the interview to avoid charges.

## Final definition of done
- Existing product CRUD remains functional.
- Two charts with different update frequencies and controlled polling.
- The dashboard reads real DynamoDB through the local server endpoint. Lambda and EventBridge Scheduler write that table. No credentials in the client or the repository.
- Reusable token-driven components and Storybook examples.
- Repeatable profiling demonstration with real measurements, not invented metrics.
- RHF/Zod form and critical tests; actual check results documented.
- Clear ADRs and README; no secrets in repository.

## Cursor execution prompt
Read this backlog and inspect the repository. Implement RET-001 only, preserving existing functionality. Run relevant checks and report changes, actual results, decisions and blockers. Stop after the ticket for my review. For subsequent tickets, follow the same process. RET-003 and RET-004 may create only the AWS resources named in those tickets. Do not add services beyond that list.
