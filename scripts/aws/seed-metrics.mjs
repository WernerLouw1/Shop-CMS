import { BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
import { createDocumentClient, createDynamoClient, reportAwsError, requireConfig } from "./config.mjs";

const config = requireConfig();
const doc = createDocumentClient(createDynamoClient(config.region));
const SEVEN_DAYS_SECONDS = 7 * 24 * 60 * 60;

function minuteBucket(date) {
  const bucket = new Date(date);
  bucket.setUTCSeconds(0, 0);
  return bucket;
}

function salesItem(timestamp, index, expiresAt) {
  return {
    pk: "METRIC#SALES",
    sk: timestamp,
    revenue: 8400 + index * 375,
    transactions: 40 + (index % 17),
    unitsSold: 55 + (index % 23),
    expiresAt,
  };
}

function inventoryItem(timestamp, expiresAt) {
  return {
    pk: "METRIC#INVENTORY",
    sk: timestamp,
    categories: [
      { name: "Produce", quantity: 420 },
      { name: "Bakery", quantity: 86 },
      { name: "Dairy", quantity: 154 },
      { name: "Household", quantity: 230 },
      { name: "Electronics", quantity: 48 },
    ],
    expiresAt,
  };
}

async function writeAll(items) {
  let pending = items.map((item) => ({ PutRequest: { Item: item } }));
  let attempt = 0;

  while (pending.length > 0) {
    if (attempt > 5) throw new Error("DynamoDB left items unprocessed after seeding");
    const chunk = pending.splice(0, 25);
    const result = await doc.send(
      new BatchWriteCommand({
        RequestItems: { [config.tableName]: chunk },
      }),
    );
    const unprocessed = result.UnprocessedItems?.[config.tableName] ?? [];
    if (unprocessed.length > 0) {
      attempt += 1;
      pending = [...unprocessed, ...pending];
    }
  }
}

try {
  const latest = minuteBucket(new Date());
  const expiresAt = Math.floor(Date.now() / 1000) + SEVEN_DAYS_SECONDS;
  const sales = Array.from({ length: 30 }, (_, index) => {
    const timestamp = new Date(latest.getTime() - (29 - index) * 60_000).toISOString();
    return salesItem(timestamp, index, expiresAt);
  });
  const inventory = inventoryItem(latest.toISOString(), expiresAt);

  await writeAll([...sales, inventory]);

  console.log(`table: ${config.tableName}`);
  console.log(`region: ${config.region}`);
  console.log(`sales: ${sales.length}`);
  console.log(`salesFrom: ${sales[0].sk}`);
  console.log(`salesTo: ${sales[sales.length - 1].sk}`);
  console.log(`inventory: ${inventory.sk}`);
  console.log(`expiresAt: ${expiresAt}`);
} catch (error) {
  reportAwsError(error);
}
