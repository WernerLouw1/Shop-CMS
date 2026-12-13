import { z } from "zod";

export const dashboardMetricsSchema = z.object({
  sales: z.array(
    z.object({
      timestamp: z.iso.datetime(),
      revenue: z.number().nonnegative(),
      transactions: z.number().int().nonnegative(),
      unitsSold: z.number().int().nonnegative(),
    }),
  ),
  inventory: z.array(
    z.object({
      category: z.string().min(1),
      quantity: z.number().int().nonnegative(),
    }),
  ),
  lastUpdated: z.iso.datetime().nullable(),
});

export type DashboardMetrics = z.infer<typeof dashboardMetricsSchema>;
