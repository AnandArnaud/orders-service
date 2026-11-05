import { appendFile, readFile } from "node:fs/promises";
import { Relaybraid, RelaybraidError } from "@relaybraid/sdk";

async function loadEnvFile() {
  let text;
  try {
    text = await readFile(new URL("../.env", import.meta.url), "utf8");
  } catch (err) {
    if (err.code === "ENOENT") return;
    throw err;
  }
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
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

await loadEnvFile();

const [customer, amount] = process.argv.slice(2);
if (!customer || !amount) {
  console.error("Usage: npm run add-order -- <customer> <amount>");
  process.exit(1);
}

const amountText = Number(amount).toFixed(2);
const row = [new Date().toISOString(), customer, amountText].join(",");
await appendFile(new URL("../orders.csv", import.meta.url), `${row}\n`);

const relaybraid = new Relaybraid();
const text = `New order from ${customer} for $${amountText}`;
try {
  await relaybraid.slack.postMessage({ channel: "#orders", text });
} catch (err) {
  if (err instanceof RelaybraidError && err.code === "connection_required") {
    console.error(
      `order recorded: ${row}\nSlack is not connected yet. Open ${err.connection?.authorization_url} and approve with the account email and code ${err.connection?.user_code}.`,
    );
  } else {
    console.error(`order recorded: ${row}\nSlack notification failed: ${err.message}`);
  }
  process.exit(1);
}

console.log(`order recorded: ${row}`);
