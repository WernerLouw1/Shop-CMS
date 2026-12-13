export function toChronologicalSales(items: readonly Record<string, unknown>[]) {
  return items
    .map((item) => ({
      timestamp: item.sk,
      revenue: item.revenue,
      transactions: item.transactions,
      unitsSold: item.unitsSold,
    }))
    .reverse();
}
