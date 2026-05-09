import Fastify, { FastifyInstance } from "fastify";
import { uptime } from "node:process";
import userRoutes from "./routes/users";
import authPlugin from "./plugins/auth";
import crudRoutes from "./routes/crud";

export async function buildApp(opts = {}): Promise<FastifyInstance> {
  const app = Fastify({
    ...opts,
    logger: {
      level: process.env.LOG_LEVEL || "info",
      redact: ["req.headers.authorization"],
    },
  });

  // plugins
  await app.register(authPlugin);

  app.get("/", async () => {
    return { message: "Welcome to the service!" };
  });

  app.get("/health", async (request, reply) => {
    try {
      const healthData = {
        status: "OK",
        timestamp: new Date().toISOString(),
        uptime: Math.floor(uptime()),
        pid: process.pid,
        memory: process.memoryUsage(),
      };
      return reply.status(200).send(healthData);
    } catch (err) {
      app.log.error(err);
      return reply.status(503).send({ status: "FAIL" });
    }
  });

  // routes
  await app.register(userRoutes, { prefix: "/users" });
  await app.register(crudRoutes, { prefix: "/api/v1/db" });

  return app;
}
