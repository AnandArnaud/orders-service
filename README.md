# orders-service

Small internal tool. `npm run add-order -- "<customer>" <amount>` appends a row to `orders.csv` and posts that order to the `#orders` Slack channel through [Relaybraid](https://relaybraid-oui20.vercel.app).

Set `RELAYBRAID_API_KEY` in the environment or in a gitignored `.env` file (never commit it). When `.env` contains that key, it is the one the command uses. Slack is connected once per Relaybraid workspace; the account owner approves that connection before messages can post.
