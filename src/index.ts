import { buildApp } from "./app";

const start = async () => {
  // Initialize the app with the factory
  const app = await buildApp();

  const PORT = Number(process.env.PORT) || 4000;
  const HOST = process.env.NODE_ENV === "production" ? "0.0.0.0" : "localhost";

  try {
    await app.listen({ port: PORT, host: HOST }).then(() => {
      console.log(`✅ Fastify: 4000`);
    });

    // Graceful Shutdown implementation
    const closeServer = async (signal: string) => {
      app.log.info(`${signal} received. Closing server...`);
      await app.close();
      process.exit(0);
    };

    process.on("SIGINT", () => closeServer("SIGINT"));
    process.on("SIGTERM", () => closeServer("SIGTERM"));
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();
