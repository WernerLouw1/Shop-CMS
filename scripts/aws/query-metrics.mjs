import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { createDocumentClient, createDynamoClient, reportAwsError, requireConfig } from "./config.mjs";

const config = requireConfig();
const doc = createDocumentClient(createDynamoClient(config.region));

async function queryPartition(pk, limit) {
  const result = await doc.send(
    new QueryCommand({
      TableName: config.tableName,
      KeyConditionExpression: "pk = :pk",
      ExpressionAttributeValues: { ":pk": pk },
      ScanIndexForward: false,
      Limit: limit,
    }),
  );
  return result.Items ?? [];
}

try {
  const [salesDescending, inventoryDescending] = await Promise.all([
    queryPartition("METRIC#SALES", 30),
    queryPartition("METRIC#INVENTORY", 1),
  ]);
  const sales = [...salesDescending].reverse();
  const inventory = inventoryDescending[0];

  console.log(`table: ${config.tableName}`);
  console.log(`region: ${config.region}`);
  console.log(`sales: ${sales.length}`);
  for (const item of sales) console.log(`salesKey: ${item.sk}`);
  if (!inventory) {
    console.log("inventoryKey: none");
  } else {
    console.log(`inventoryKey: ${inventory.sk}`);
    for (const category of inventory.categories ?? []) {
      console.log(`category: ${category.name} ${category.quantity}`);
    }
  }
} catch (error) {
  reportAwsError(error);
}
