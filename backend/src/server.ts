import { validateEnv } from "./lib/env";
import { createApp } from "./app";

validateEnv();
const app = createApp();
const port = Number(process.env.PORT ?? 4000);

app.listen(port, () => {
  console.log(`CareConnect API listening on port ${port}`);
});
