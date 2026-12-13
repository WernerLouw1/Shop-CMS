import { existsSync, readFileSync } from "node:fs";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const TABLE_DEFAULT = "retail-dashboard-metrics";

function loadLocalEnv() {
  if (!existsSync(".env")) return;

  for (const line of readFileSync(".env", "utf8").split("\n")) {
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

export function requireConfig() {
  loadLocalEnv();

  const region = process.env.AWS_REGION;
  const tableName = process.env.RETAIL_METRICS_TABLE || TABLE_DEFAULT;
  if (!region) {
    console.error(
      "Set AWS_REGION and AWS_PROFILE in .env. Copy .env.example, then run aws configure or aws sso login for that profile.",
    );
    process.exit(1);
  }

  return {
    region,
    tableName,
    profile: process.env.AWS_PROFILE ?? "",
  };
}

export function createDynamoClient(region) {
  return new DynamoDBClient({ region });
}

export function createDocumentClient(client) {
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: { removeUndefinedValues: true },
  });
}

export function reportAwsError(error) {
  const name = error?.name ?? "Error";
  const message = error instanceof Error ? error.message : String(error);
  console.error(`${name}: ${message}`);
  if (name === "CredentialsProviderError" || /credential/i.test(message)) {
    console.error(
      "No AWS credentials were found. Install the AWS CLI, configure a profile, and set AWS_PROFILE plus AWS_REGION in .env.",
    );
  }
  process.exit(1);
}
