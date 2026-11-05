# orders-service

Small internal tool. `npm run add-order -- "<customer>" <amount>` appends a row to `orders.csv` and posts the order in the `#orders` Slack channel through [Relaybraid](https://relaybraid-oui20.vercel.app).

Set `RELAYBRAID_API_KEY` in the environment, or in a gitignored `.env` file in this directory. Slack is connected once for the Relaybraid workspace. Until that connection is approved, `add-order` refuses to record the order and prints the approval link.

The ops team watches `#orders` for new orders.
