import { appendFile, readFile } from "node:fs/promises";
import { Relaybraid, RelaybraidError } from "@relaybraid/sdk";

// A project .env key wins over a stale RELAYBRAID_API_KEY already in the environment.
async function applyProjectEnv() {
  let text;
  try {
    text = await readFile(new URL("../.env", import.meta.url), "utf8");
  } catch (err) {
    if (err && err.code === "ENOENT") return;
    throw err;
  }
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 1) continue;
    const key = trimmed.slice(0, eq).trim();
    if (key !== "RELAYBRAID_API_KEY") continue;
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (value) process.env.RELAYBRAID_API_KEY = value;
  }
}

await applyProjectEnv();

const [customer, amount] = process.argv.slice(2);
if (!customer || !amount) {
  console.error("Usage: npm run add-order -- <customer> <amount>");
  process.exit(1);
}

const amountValue = Number(amount);
if (!Number.isFinite(amountValue)) {
  console.error("Amount must be a number.");
  process.exit(1);
}

const recordedAt = new Date().toISOString();
const amountText = amountValue.toFixed(2);
const row = [recordedAt, customer, amountText].join(",");
await appendFile(new URL("../orders.csv", import.meta.url), `${row}\n`);
console.log(`order recorded: ${row}`);

let relaybraid;
try {
  relaybraid = new Relaybraid();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}

try {
  const result = await relaybraid.slack.postMessage({
    channel: "#orders",
    text: `New order: ${customer} — ${amountText} (${recordedAt})`,
  });
  const channel = result.output?.channel ?? "#orders";
  console.log(`slack notified: ${channel}`);
} catch (err) {
  if (err instanceof RelaybraidError && err.code === "connection_required" && err.connection) {
    const { authorization_url: url, user_code: code } = err.connection;
    console.error(
      `Slack is not connected yet. Open ${url} and approve with the Relaybraid account email and code ${code}.`,
    );
  } else {
    console.error(err instanceof Error ? err.message : err);
  }
  process.exit(1);
}
