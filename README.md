# orders-service

Small internal tool. `npm run add-order -- "<customer>" <amount>` appends a row to `orders.csv` and posts that order to the `#orders` Slack channel through Relaybraid.

Put the workspace API key in `.env` as `RELAYBRAID_API_KEY` (see `.env.example`). That file stays out of git, and it is the key the command uses. Slack is connected once, by the Relaybraid account owner.
