# orders-service

Small internal tool. `npm run add-order -- "<customer>" <amount>` appends a row to `orders.csv` and posts the order in the `#orders` Slack channel through [Relaybraid](https://relaybraid-oui20.vercel.app).

Set `RELAYBRAID_API_KEY` in the environment or in a gitignored `.env` file. Slack is connected once for the Relaybraid workspace; until that connection is approved, `add-order` exits without writing the row.
