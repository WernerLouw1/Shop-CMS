# Dashboard checks

Recorded for the testing and accessibility pass. These checks do not certify WCAG 2.2 AA.

## Commands

Run on Node 24.18.0, 13 Dec 2026.

| Command | Result |
| --- | --- |
| `pnpm typecheck` | Passed |
| `pnpm lint` | Passed |
| `pnpm test` | Passed. 29 files, 51 tests |
| `pnpm test:e2e` | Passed. 3 Chromium tests. The preview server serves the built app, and Playwright answers `/api/dashboard/metrics`, so the run does not call AWS |
| `storybook --help` | No test command. Storybook can start with `pnpm storybook`. The accessibility addon is already configured |

## Storybook play test

`PollingController` has an Interaction story that selects a 60 second interval, pauses, and refreshes. It was not executed. Storybook 11.0.5 in this project has no test runner, and the MSW stories from the Storybook ticket are not in place yet. The same interval change and pause are covered by the Playwright dashboard test, using the keyboard.

## End-to-end

- Mocked metrics render Produce 425 and 52 transactions. Tabbing reaches Polling interval. The focused select has a 3px outline. Changing the interval to 10 seconds updates the status. Tabbing lands on Pause, and Enter switches it to Resume.
- A 502 response shows “Sales are unavailable.” and “Inventory is unavailable.” after the query retries.
- At 390px wide, the dashboard shows the mocked inventory line and the page has no horizontal overflow.

## Accessibility checklist

| Check | What was found |
| --- | --- |
| Keyboard | Playwright tabbed to the polling interval and activated Pause with Enter |
| Visible focus | Buttons, inputs, selects, and textareas use a 3px outline with a 2px offset. The select’s outline width was 3px after keyboard focus. The outline colour was not measured against every background |
| Labels | The interval select is named “Polling interval”. Pause, Resume, and Refresh are icon buttons with accessible names |
| Chart alternative | Sales and inventory each have a disclosure labelled “Sales data table” and “Inventory data table”. The chart frame also sets an `aria-label` on a `div` without a role, so that name was not exposed as a region |
| Contrast | Computed from the token hex values. Primary text `#17202d` on `#f7f8fa` is 15.43:1 and on white is 16.39:1. Secondary text `#5f6b7a` on white is 5.43:1 and on `#f7f8fa` is 5.11:1. Sales stroke `#0f6e6e` on white is 6.04:1. Inventory stroke `#3e4c9a` on white is 7.76:1. Normal text needs 4.5:1 and graphical strokes need 3:1. These pairs meet those ratios. Other combinations were not calculated |
| Status announcements | Connection status keeps a visually hidden `role="status"` region. It announces when the state becomes retrying, disconnected, paused, or stale |
| Reflow | Below 800px the two metric charts stack. The 390px Playwright run had no horizontal overflow |

A screen reader was not used. Colour contrast was calculated for the pairs above, not sampled from a rendered screenshot.
