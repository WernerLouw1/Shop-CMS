import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "../../..");

function loadProjectEnv() {
  const path = join(projectRoot, ".env");
  if (!existsSync(path)) return;

  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!key || !value || process.env[key] !== undefined) continue;
    process.env[key] = value;
  }
}

export function getMetricsDocumentClient() {
  loadProjectEnv();
  const region = process.env.AWS_REGION;
  const tableName = process.env.RETAIL_METRICS_TABLE || "retail-dashboard-metrics";
  if (!region) {
    const error = new Error("AWS_REGION is not set");
    error.name = "AwsConfigError";
    throw error;
  }

  const client = new DynamoDBClient({ region });
  return {
    tableName,
    documentClient: DynamoDBDocumentClient.from(client, {
      marshallOptions: { removeUndefinedValues: true },
    }),
  };
}
