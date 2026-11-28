import { env } from "@Christus-Veritas-Technologies/env/api";
import { serve } from "@hono/node-server";

import app from "./app";

const server = serve({ fetch: app.fetch, port: env.PORT, hostname: "0.0.0.0" }, (info) => {
  console.log(`CVT API listening on http://localhost:${info.port}`);
});

// Let Docker / Coolify stop the container cleanly.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
