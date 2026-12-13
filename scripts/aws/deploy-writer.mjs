import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { createDocumentClient, createDynamoClient, requireConfig } from "./config.mjs";

const config = requireConfig();
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const handlerSource = join(root, "infra/lambda/retail-metrics-generator/index.mjs");
const functionName = "retail-metrics-generator";
const scheduleName = "retail-metrics-every-minute";
const generatorRole = "retail-metrics-generator-role";
const schedulerRole = "retail-metrics-scheduler-role";
const awsEnv = {
  ...process.env,
  AWS_PROFILE: config.profile,
  AWS_REGION: config.region,
  AWS_DEFAULT_OUTPUT: "json",
  AWS_PAGER: "",
};

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { env: awsEnv, maxBuffer: 20 * 1024 * 1024, ...options }, (error, stdout, stderr) => {
      if (error) {
        const failure = new Error(stderr?.trim() || error.message);
        failure.code = error.code;
        reject(failure);
        return;
      }
      resolve(stdout.trim());
    });
  });
}

async function aws(args) {
  const stdout = await run("aws", args);
  return stdout ? JSON.parse(stdout) : {};
}

async function awsAllowing(args, allowedCodes) {
  try {
    return await aws(args);
  } catch (error) {
    if (allowedCodes.some((code) => error.message.includes(code))) return null;
    throw error;
  }
}

async function accountId() {
  const identity = await aws(["sts", "get-caller-identity"]);
  return identity.Account;
}

async function ensureRole(name, trust) {
  const created = await awsAllowing(
    ["iam", "create-role", "--role-name", name, "--assume-role-policy-document", JSON.stringify(trust)],
    ["EntityAlreadyExists"],
  );
  if (created?.Role?.Arn) return created.Role.Arn;
  const existing = await aws(["iam", "get-role", "--role-name", name]);
  return existing.Role.Arn;
}

async function packageFunction() {
  const directory = await mkdtemp(join(tmpdir(), "retail-writer-"));
  await run("cp", [handlerSource, join(directory, "index.mjs")]);
  await run("npm", ["init", "-y"], { cwd: directory });
  await run("npm", ["install", "@aws-sdk/client-dynamodb", "--omit=dev"], { cwd: directory });
  await run("zip", ["-qr", "function.zip", "index.mjs", "node_modules"], { cwd: directory });
  return { directory, zipPath: join(directory, "function.zip") };
}

async function createFunction(roleArn, zipPath, environment) {
  const args = [
    "lambda",
    "create-function",
    "--function-name",
    functionName,
    "--runtime",
    "nodejs22.x",
    "--role",
    roleArn,
    "--handler",
    "index.handler",
    "--timeout",
    "10",
    "--memory-size",
    "128",
    "--zip-file",
    `fileb://${zipPath}`,
    "--environment",
    environment,
  ];
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    try {
      return await aws(args);
    } catch (error) {
      if (error.message.includes("ResourceConflictException")) return null;
      if (!error.message.includes("cannot be assumed")) throw error;
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
  throw new Error("Lambda could not assume its execution role");
}

async function ensureFunction(roleArn, zipPath) {
  const environment = JSON.stringify({ Variables: { RETAIL_METRICS_TABLE: config.tableName } });
  const created = await createFunction(roleArn, zipPath, environment);

  if (!created) {
    await aws([
      "lambda",
      "update-function-code",
      "--function-name",
      functionName,
      "--zip-file",
      `fileb://${zipPath}`,
    ]);
    await aws(["lambda", "wait", "function-updated-v2", "--function-name", functionName]);
    await aws([
      "lambda",
      "update-function-configuration",
      "--function-name",
      functionName,
      "--runtime",
      "nodejs22.x",
      "--role",
      roleArn,
      "--handler",
      "index.handler",
      "--timeout",
      "10",
      "--memory-size",
      "128",
      "--environment",
      environment,
    ]);
    await aws(["lambda", "wait", "function-updated-v2", "--function-name", functionName]);
  }

  await aws(["lambda", "wait", "function-active-v2", "--function-name", functionName]);
}

async function queryLatest(pk) {
  const doc = createDocumentClient(createDynamoClient(config.region));
  const result = await doc.send(
    new QueryCommand({
      TableName: config.tableName,
      KeyConditionExpression: "pk = :pk",
      ExpressionAttributeValues: { ":pk": pk },
      ScanIndexForward: false,
      Limit: 1,
    }),
  );
  return result.Items?.[0] ?? null;
}

async function logMessages(startTime) {
  try {
    const result = await aws([
      "logs",
      "filter-log-events",
      "--log-group-name",
      `/aws/lambda/${functionName}`,
      "--start-time",
      String(startTime),
    ]);
    return (result.events ?? []).map((event) => event.message.trim()).filter(Boolean);
  } catch (error) {
    if (error.message.includes("ResourceNotFoundException")) return [];
    throw error;
  }
}

function parsedLogs(messages) {
  return messages.flatMap((message) => {
    const start = message.indexOf("{");
    const end = message.lastIndexOf("}");
    if (start === -1 || end < start) return [];
    try {
      const parsed = JSON.parse(message.slice(start, end + 1));
      return parsed.sk ? [parsed] : [];
    } catch {
      return [];
    }
  });
}

try {
  const account = await accountId();
  const tableArn = `arn:aws:dynamodb:${config.region}:${account}:table/${config.tableName}`;
  const functionArn = `arn:aws:lambda:${config.region}:${account}:function:${functionName}`;
  const logArn = `arn:aws:logs:${config.region}:${account}:log-group:/aws/lambda/${functionName}`;

  const generatorArn = await ensureRole(generatorRole, {
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Principal: { Service: "lambda.amazonaws.com" },
        Action: "sts:AssumeRole",
      },
    ],
  });
  await aws([
    "iam",
    "put-role-policy",
    "--role-name",
    generatorRole,
    "--policy-name",
    "write-metrics",
    "--policy-document",
    JSON.stringify({
      Version: "2012-10-17",
      Statement: [
        { Effect: "Allow", Action: "dynamodb:PutItem", Resource: tableArn },
        {
          Effect: "Allow",
          Action: ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"],
          Resource: [logArn, `${logArn}:*`],
        },
      ],
    }),
  ]);

  console.log(`role: ${generatorArn}`);
  console.log("waiting for the Lambda role to become assumable");
  await new Promise((resolve) => setTimeout(resolve, 10000));

  const packaged = await packageFunction();
  try {
    await ensureFunction(generatorArn, packaged.zipPath);
  } finally {
    await rm(packaged.directory, { recursive: true, force: true });
  }
  console.log(`function: ${functionArn}`);

  const started = Date.now();
  const manualOutput = join(tmpdir(), "retail-metrics-manual.json");
  await writeFile(manualOutput, "");
  const manual = await aws([
    "lambda",
    "invoke",
    "--function-name",
    functionName,
    "--payload",
    JSON.stringify({ manual: true }),
    "--cli-binary-format",
    "raw-in-base64-out",
    manualOutput,
  ]);
  const manualBody = JSON.parse(await run("cat", [manualOutput]));
  console.log(`manualStatus: ${manual.StatusCode ?? ""} ${manual.FunctionError ?? "ok"}`);
  console.log(`manualBody: ${JSON.stringify(manualBody)}`);

  const sales = await queryLatest("METRIC#SALES");
  const inventory = await queryLatest("METRIC#INVENTORY");
  console.log(`latestSales: ${sales?.sk ?? "none"}`);
  console.log(`latestInventory: ${inventory?.sk ?? "none"}`);

  const schedulerArn = await ensureRole(schedulerRole, {
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Principal: { Service: "scheduler.amazonaws.com" },
        Action: "sts:AssumeRole",
        Condition: { StringEquals: { "aws:SourceAccount": account } },
      },
    ],
  });
  await aws([
    "iam",
    "put-role-policy",
    "--role-name",
    schedulerRole,
    "--policy-name",
    "invoke-writer",
    "--policy-document",
    JSON.stringify({
      Version: "2012-10-17",
      Statement: [{ Effect: "Allow", Action: "lambda:InvokeFunction", Resource: functionArn }],
    }),
  ]);
  console.log(`schedulerRole: ${schedulerArn}`);
  await new Promise((resolve) => setTimeout(resolve, 10000));

  const schedule = await awsAllowing(
    [
      "scheduler",
      "create-schedule",
      "--name",
      scheduleName,
      "--schedule-expression",
      "rate(1 minute)",
      "--flexible-time-window",
      "Mode=OFF",
      "--state",
      "ENABLED",
      "--target",
      JSON.stringify({ Arn: functionArn, RoleArn: schedulerArn }),
    ],
    ["ConflictException"],
  );
  console.log(`schedule: ${schedule?.ScheduleArn ?? `${scheduleName} already exists`}`);

  const deadline = Date.now() + 180000;
  let scheduled = [];
  while (Date.now() < deadline && scheduled.length === 0) {
    await new Promise((resolve) => setTimeout(resolve, 15000));
    const messages = await logMessages(started);
    const entries = parsedLogs(messages);
    const manualEntry = entries.find((entry) => entry.source === "manual");
    scheduled = entries.filter((entry) => entry.source === "schedule" && entry.sk !== manualEntry?.sk);
    if (scheduled.length === 0) {
      const sameMinute = entries.filter((entry) => entry.source === "schedule");
      if (sameMinute.length > 0) console.log(`scheduleSeen: ${sameMinute[0].sk} waiting for the next minute`);
    }
  }

  const messages = await logMessages(started);
  for (const entry of parsedLogs(messages)) {
    console.log(`log: ${JSON.stringify(entry)}`);
  }
  if (scheduled.length === 0) throw new Error("No later scheduled invocation appeared within 3 minutes");

  const salesAfter = await queryLatest("METRIC#SALES");
  const inventoryAfter = await queryLatest("METRIC#INVENTORY");
  console.log(`salesAfterSchedule: ${salesAfter?.sk ?? "none"}`);
  console.log(`inventoryAfterSchedule: ${inventoryAfter?.sk ?? "none"}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
