export const performanceMessages = {
  title: "Performance",
  intro: "Compare an unoptimised chart baseline with the same local replay.",
  heading: "Performance",
  summary: "Local replay for the Profiler. The live dashboard still reads the store table.",
  baselineNote:
    "Intentionally unoptimised. Every second the parent copies both series and passes new props into both charts.",
  optimisedNote:
    "Same points, chart size, and animation settings. The inventory chart renders only when its series changes.",
  profilerHint:
    "In React DevTools, open Profiler and enable Record why each component rendered while profiling. Record about ten seconds on Baseline, switch to Optimised, and record again. Compare commit time, and whether the inventory chart rendered.",
  implementation: "Implementation",
  baseline: "Baseline",
  optimised: "Optimised",
  reset: "Reset replay",
  step: (step: number) => `Step ${step}`,
  cadence: (points: number) =>
    `${points} points in each chart. Sales adds one reading every second. Inventory changes every 10 seconds.`,
  sales: "Sales",
  inventory: "Inventory",
  revenue: "Revenue",
  units: "Units on hand",
  timeAxis: "Time",
  latestSales: (count: number, revenue: string) => `${count} readings. Latest ${revenue}.`,
  latestInventory: (count: number, quantity: string) => `${count} readings. Latest ${quantity}.`,
  salesCommits: (count: number) => `Sales update commits: ${count}`,
  inventoryCommits: (count: number) => `Inventory update commits: ${count}`,
  lastCommit: (duration: string) => `Last chart-tree commit: ${duration}`,
  averageCommit: (duration: string, count: number) => `Average commit, last ${count}: ${duration}`,
  waitingForLast: "Last chart-tree commit: waiting for the first update.",
  waiting: "Average commit: waiting for updates.",
};
