import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({});
const tableName = process.env.RETAIL_METRICS_TABLE;
const SEVEN_DAYS_SECONDS = 7 * 24 * 60 * 60;
const POINTS_PER_RUN = 3;
const POINT_SPACING_SECONDS = 20;

function minuteBucket(date = new Date()) {
  const bucket = new Date(date);
  bucket.setUTCSeconds(0, 0);
  return bucket;
}

function samplePoints(date = new Date()) {
  const end = minuteBucket(date);
  return Array.from({ length: POINTS_PER_RUN }, (_, index) => {
    const point = new Date(end);
    point.setUTCSeconds((index - (POINTS_PER_RUN - 1)) * POINT_SPACING_SECONDS, 0);
    return point;
  });
}

function numberAttribute(value) {
  return { N: String(value) };
}

function salesItem(point, expiresAt) {
  const minute = point.getUTCMinutes();
  const step = point.getUTCSeconds() / POINT_SPACING_SECONDS;
  return {
    pk: { S: "METRIC#SALES" },
    sk: { S: point.toISOString() },
    revenue: numberAttribute(9200 + minute * 25 + step * 8),
    transactions: numberAttribute(36 + minute + step),
    unitsSold: numberAttribute(48 + minute + step),
    expiresAt: numberAttribute(expiresAt),
  };
}

function inventoryItem(point, expiresAt) {
  const minute = point.getUTCMinutes();
  const step = point.getUTCSeconds() / POINT_SPACING_SECONDS;
  return {
    pk: { S: "METRIC#INVENTORY" },
    sk: { S: point.toISOString() },
    categories: {
      L: [
        { M: { name: { S: "Produce" }, quantity: numberAttribute(410 + minute + step) } },
        { M: { name: { S: "Bakery" }, quantity: numberAttribute(80 + (minute % 7) + step) } },
        { M: { name: { S: "Dairy" }, quantity: numberAttribute(150) } },
        { M: { name: { S: "Household" }, quantity: numberAttribute(220) } },
        { M: { name: { S: "Electronics" }, quantity: numberAttribute(40 + (minute % 5)) } },
      ],
    },
    expiresAt: numberAttribute(expiresAt),
  };
}

export async function handler(event = {}) {
  if (!tableName) throw new Error("RETAIL_METRICS_TABLE is not set");

  const points = samplePoints();
  const sk = points[points.length - 1].toISOString();
  const minute = minuteBucket().getUTCMinutes();
  const expiresAt = Math.floor(Date.now() / 1000) + SEVEN_DAYS_SECONDS;
  const source = event.manual === true ? "manual" : "schedule";
  const wrote = ["METRIC#SALES"];

  try {
    for (const point of points) {
      await client.send(new PutItemCommand({ TableName: tableName, Item: salesItem(point, expiresAt) }));
    }

    if (minute % 5 === 0) {
      wrote.push("METRIC#INVENTORY");
      for (const point of points) {
        await client.send(new PutItemCommand({ TableName: tableName, Item: inventoryItem(point, expiresAt) }));
      }
    }

    console.log(JSON.stringify({ source, wrote, sk, count: points.length * wrote.length }));
    return { source, wrote, sk, count: points.length * wrote.length };
  } catch (error) {
    console.error(JSON.stringify({ source, sk, error: error instanceof Error ? error.message : String(error) }));
    throw error;
  }
}
