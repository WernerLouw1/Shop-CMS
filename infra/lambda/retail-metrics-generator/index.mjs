import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({});
const tableName = process.env.RETAIL_METRICS_TABLE;
const SEVEN_DAYS_SECONDS = 7 * 24 * 60 * 60;

function minuteBucket(date = new Date()) {
  const bucket = new Date(date);
  bucket.setUTCSeconds(0, 0);
  return bucket;
}

function numberAttribute(value) {
  return { N: String(value) };
}

export async function handler(event = {}) {
  if (!tableName) throw new Error("RETAIL_METRICS_TABLE is not set");

  const bucket = minuteBucket();
  const sk = bucket.toISOString();
  const minute = bucket.getUTCMinutes();
  const expiresAt = Math.floor(Date.now() / 1000) + SEVEN_DAYS_SECONDS;
  const source = event.manual === true ? "manual" : "schedule";
  const wrote = ["METRIC#SALES"];

  try {
    await client.send(
      new PutItemCommand({
        TableName: tableName,
        Item: {
          pk: { S: "METRIC#SALES" },
          sk: { S: sk },
          revenue: numberAttribute(9200 + minute * 25),
          transactions: numberAttribute(36 + minute),
          unitsSold: numberAttribute(48 + minute),
          expiresAt: numberAttribute(expiresAt),
        },
      }),
    );

    if (minute % 5 === 0) {
      wrote.push("METRIC#INVENTORY");
      await client.send(
        new PutItemCommand({
          TableName: tableName,
          Item: {
            pk: { S: "METRIC#INVENTORY" },
            sk: { S: sk },
            categories: {
              L: [
                { M: { name: { S: "Produce" }, quantity: numberAttribute(410 + minute) } },
                { M: { name: { S: "Bakery" }, quantity: numberAttribute(80 + (minute % 7)) } },
                { M: { name: { S: "Dairy" }, quantity: numberAttribute(150) } },
                { M: { name: { S: "Household" }, quantity: numberAttribute(220) } },
                { M: { name: { S: "Electronics" }, quantity: numberAttribute(40 + (minute % 5)) } },
              ],
            },
            expiresAt: numberAttribute(expiresAt),
          },
        }),
      );
    }

    console.log(JSON.stringify({ source, wrote, sk }));
    return { source, wrote, sk };
  } catch (error) {
    console.error(JSON.stringify({ source, sk, error: error instanceof Error ? error.message : String(error) }));
    throw error;
  }
}
