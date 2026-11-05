import { appendFile, readFile } from "node:fs/promises";
import { Relaybraid, RelaybraidError } from "@relaybraid/sdk";

await loadProjectEnv();

const [customer, amount] = process.argv.slice(2);
if (!customer || !amount) {
  console.error("Usage: npm run add-order -- <customer> <amount>");
  process.exit(1);
}

const timestamp = new Date().toISOString();
const money = Number(amount).toFixed(2);
const row = [timestamp, customer, money].join(",");

let relaybraid;
try {
  relaybraid = new Relaybraid();
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}

try {
  await relaybraid.slack.postMessage({
    channel: "#orders",
    text: `New order: ${customer} for $${money} (${timestamp})`,
  });
} catch (err) {
  if (err instanceof RelaybraidError && err.code === "connection_required") {
    const url = err.connection?.authorization_url;
    const code = err.connection?.user_code;
    console.error("Slack is not connected yet, so this order was not saved.");
    if (url) console.error(`Open ${url}`);
    if (code) {
      console.error(
        `Approve with the Relaybraid account email and code ${code}.`,
      );
    }
    process.exit(1);
  }
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Could not post the order to #orders: ${message}`);
  console.error("The order was not saved.");
  process.exit(1);
}

await appendFile(new URL("../orders.csv", import.meta.url), `${row}\n`);
console.log(`order recorded: ${row}`);

async function loadProjectEnv() {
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
    if (process.env[key]) continue;
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}
