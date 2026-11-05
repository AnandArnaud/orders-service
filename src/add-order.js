import { appendFile } from "node:fs/promises";
import { Relaybraid, RelaybraidError } from "@relaybraid/sdk";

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
