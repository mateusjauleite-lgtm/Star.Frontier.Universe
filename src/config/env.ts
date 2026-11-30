const port = Number.parseInt(process.env.PORT ?? "8080", 10);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port (1-65535).");
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  host: process.env.HOST ?? "0.0.0.0",
  port,
  universeId: process.env.UNIVERSE_ID ?? "star-frontier-main",
  firebaseProjectId: process.env.FIREBASE_PROJECT_ID?.trim() || null
});
