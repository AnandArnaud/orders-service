import { appendFile } from "node:fs/promises";
import { Relaybraid, RelaybraidError } from "@relaybraid/sdk";

const [customer, amount] = process.argv.slice(2);
if (!customer || !amount) {
  console.error("Usage: npm run add-order -- <customer> <amount>");
  process.exit(1);
}

const amountText = Number(amount).toFixed(2);
const row = [new Date().toISOString(), customer, amountText].join(",");
const text = `New order: ${customer} — $${amountText}`;

const relaybraid = new Relaybraid();

let run;
try {
  run = await relaybraid.actions.run("slack.post_message", {
    channel: "#orders",
    text,
    purpose: "Post in Slack #orders when a new order is recorded.",
  });
} catch (err) {
  if (err instanceof RelaybraidError && err.code === "connection_required" && err.connection) {
    const { authorization_url, user_code } = err.connection;
    console.error(
      `Slack is not connected. Open ${authorization_url}, confirm the Relaybraid account email and code ${user_code}, then click Approve.`,
    );
  } else {
    console.error(err instanceof Error ? err.message : err);
  }
  process.exit(1);
}

await appendFile(new URL("../orders.csv", import.meta.url), `${row}\n`);
console.log(`order recorded: ${row}`);
console.log(`posted to ${run.output?.channel ?? "#orders"} (${run.run_id})`);
