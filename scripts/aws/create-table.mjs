import {
  CreateTableCommand,
  DescribeTableCommand,
  DescribeTimeToLiveCommand,
  UpdateTimeToLiveCommand,
  waitUntilTableExists,
} from "@aws-sdk/client-dynamodb";
import { createDynamoClient, reportAwsError, requireConfig } from "./config.mjs";

const config = requireConfig();
const client = createDynamoClient(config.region);

async function ensureTable() {
  try {
    const existing = await client.send(new DescribeTableCommand({ TableName: config.tableName }));
    return existing.Table?.TableStatus ?? "UNKNOWN";
  } catch (error) {
    if (error?.name !== "ResourceNotFoundException") throw error;
  }

  await client.send(
    new CreateTableCommand({
      TableName: config.tableName,
      BillingMode: "PAY_PER_REQUEST",
      AttributeDefinitions: [
        { AttributeName: "pk", AttributeType: "S" },
        { AttributeName: "sk", AttributeType: "S" },
      ],
      KeySchema: [
        { AttributeName: "pk", KeyType: "HASH" },
        { AttributeName: "sk", KeyType: "RANGE" },
      ],
    }),
  );

  const created = await waitUntilTableExists({ client, maxWaitTime: 180 }, { TableName: config.tableName });
  if (created.state !== "SUCCESS") {
    throw new Error(`Table ${config.tableName} did not become ACTIVE`);
  }
  return "ACTIVE";
}

async function ensureTtl() {
  const described = await client.send(new DescribeTimeToLiveCommand({ TableName: config.tableName }));
  const current = described.TimeToLiveDescription?.TimeToLiveStatus;
  if (current !== "ENABLED" && current !== "ENABLING") {
    await client.send(
      new UpdateTimeToLiveCommand({
        TableName: config.tableName,
        TimeToLiveSpecification: { AttributeName: "expiresAt", Enabled: true },
      }),
    );
  }

  const deadline = Date.now() + 180_000;
  let status = current;
  while (Date.now() < deadline) {
    const check = await client.send(new DescribeTimeToLiveCommand({ TableName: config.tableName }));
    status = check.TimeToLiveDescription?.TimeToLiveStatus ?? "UNKNOWN";
    if (status === "ENABLED") return status;
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error(`TTL status is ${status}, expected ENABLED`);
}

try {
  const status = await ensureTable();
  const described = await client.send(new DescribeTableCommand({ TableName: config.tableName }));
  const tableStatus = described.Table?.TableStatus ?? status;
  const ttl = await ensureTtl();
  console.log(`table: ${config.tableName}`);
  console.log(`region: ${config.region}`);
  console.log(`status: ${tableStatus}`);
  console.log(`ttl: ${ttl}`);
} catch (error) {
  reportAwsError(error);
}
