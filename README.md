# orders-service

Small internal tool. `npm run add-order -- "<customer>" <amount>` appends a row to `orders.csv` and posts the order to the `#orders` Slack channel through [Relaybraid](https://relaybraid-oui20.vercel.app).

Put the workspace API key in `RELAYBRAID_API_KEY`. A `.env` file in this directory is loaded automatically (see `.env.example`). Slack is connected once by the Relaybraid account owner; until that approval, the command records the order and exits with the approval link.
