import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { getMetricsDocumentClient } from "../../../lib/aws/dynamodb.ts";
import { dashboardMetricsSchema, type DashboardMetrics } from "../schemas/dashboard-metrics.ts";

export class DashboardMetricsError extends Error {
  readonly status: number;

  constructor(status: number) {
    super("Metrics are unavailable.");
    this.name = "DashboardMetricsError";
    this.status = status;
  }
}

type MetricItem = Record<string, unknown>;

function asRecord(value: unknown): MetricItem | undefined {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as MetricItem;
  }
  return undefined;
}

function newestTimestamp(timestamps: string[]) {
  return timestamps.reduce<string | null>((latest, timestamp) => {
    if (!latest || Date.parse(timestamp) > Date.parse(latest)) return timestamp;
    return latest;
  }, null);
}

async function queryPartition(
  documentClient: ReturnType<typeof getMetricsDocumentClient>["documentClient"],
  tableName: string,
  pk: string,
  limit: number,
) {
  const result = await documentClient.send(
    new QueryCommand({
      TableName: tableName,
      KeyConditionExpression: "pk = :pk",
      ExpressionAttributeValues: { ":pk": pk },
      ScanIndexForward: false,
      Limit: limit,
    }),
  );
  return result.Items ?? [];
}

function mapSales(items: MetricItem[]) {
  return items.map((item) => ({
    timestamp: item.sk,
    revenue: item.revenue,
    transactions: item.transactions,
    unitsSold: item.unitsSold,
  }));
}

function mapInventory(item: MetricItem | undefined) {
  if (!Array.isArray(item?.categories)) return [];
  return item.categories.map((entry) => {
    const category = asRecord(entry);
    return {
      category: category?.name,
      quantity: category?.quantity,
    };
  });
}

export async function readDashboardMetrics(): Promise<DashboardMetrics> {
  try {
    const { documentClient, tableName } = getMetricsDocumentClient();
    const [salesDescending, inventoryDescending] = await Promise.all([
      queryPartition(documentClient, tableName, "METRIC#SALES", 30),
      queryPartition(documentClient, tableName, "METRIC#INVENTORY", 1),
    ]);
    const inventoryItem = inventoryDescending[0];
    const timestamps = [
      ...salesDescending.flatMap((item) => (typeof item.sk === "string" ? [item.sk] : [])),
      ...(typeof inventoryItem?.sk === "string" ? [inventoryItem.sk] : []),
    ];

    return dashboardMetricsSchema.parse({
      sales: mapSales(salesDescending).reverse(),
      inventory: mapInventory(inventoryItem),
      lastUpdated: newestTimestamp(timestamps),
    });
  } catch (error) {
    if (error instanceof DashboardMetricsError) throw error;
    const name = error instanceof Error ? error.name : "";
    const status = name === "ZodError" || name === "AwsConfigError" ? 500 : 502;
    console.error("dashboard metrics read failed", error instanceof Error ? error.name : "Error");
    throw new DashboardMetricsError(status);
  }
}
