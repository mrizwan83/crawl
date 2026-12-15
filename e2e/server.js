// Runs the built site on a throwaway database with the starter crawls in it.
const { spawn } = require("node:child_process");
const crypto = require("node:crypto");
const path = require("node:path");
const { MongoMemoryServer } = require("mongodb-memory-server-core");

(async () => {
  const database = await MongoMemoryServer.create();
  const app = spawn(process.execPath, ["app.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, NODE_ENV: "production", SEED: "true", PORT: "5056", MONGO_URI: database.getUri(), SECRET_OR_KEY: crypto.randomUUID() },
    stdio: "inherit",
  });
  const stop = async () => { app.kill(); await database.stop(); process.exit(); };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
})();
