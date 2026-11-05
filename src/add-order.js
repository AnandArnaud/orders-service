import { appendFile } from "node:fs/promises";
import { Relaybraid, RelaybraidError } from "@relaybraid/sdk";

const [customer, amount] = process.argv.slice(2);
if (!customer || !amount) {
  console.error("Usage: npm run add-order -- <customer> <amount>");
  process.exit(1);
}

const recordedAt = new Date().toISOString();
const amountFormatted = Number(amount).toFixed(2);
const row = [recordedAt, customer, amountFormatted].join(",");
await appendFile(new URL("../orders.csv", import.meta.url), `${row}\n`);
console.log(`order recorded: ${row}`);

const text = `New order: ${customer} — $${amountFormatted}`;
const relaybraid = new Relaybraid();

try {
  const run = await relaybraid.slack.postMessage({ channel: "#orders", text });
  console.log(`slack notified: ${run.output?.channel ?? "#orders"} ${run.output?.ts ?? run.run_id}`);
} catch (err) {
  if (err instanceof RelaybraidError && err.code === "connection_required" && err.connection) {
    const { authorization_url: url, user_code: code } = err.connection;
    console.error(
      `Slack is not connected yet. Open ${url} and approve with the Relaybraid account email and code ${code}.`,
    );
  } else {
    console.error(`slack notification failed: ${err.message}`);
  }
  process.exit(1);
}
