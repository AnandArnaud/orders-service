# orders-service

Small internal tool. `npm run add-order -- "<customer>" <amount>` appends a row to `orders.csv` and posts the order in the `#orders` Slack channel through [Relaybraid](https://relaybraid-oui20.vercel.app).

Set `RELAYBRAID_API_KEY` in a gitignored `.env` file in this directory. When that file defines the key, it is the one `add-order` uses. Slack is connected once for the Relaybraid workspace. Until that connection is approved, `add-order` refuses to record the order and prints the approval link.

The ops team watches `#orders` for new orders.
