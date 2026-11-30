import Fastify from "fastify";
import websocket from "@fastify/websocket";
import { env } from "../config/env.js";
import { verifyFirestoreConnection } from "../firebase/firestore.js";
import {
  parseClientMessage,
  PROTOCOL_VERSION,
  type ServerMessage
} from "../protocol/messages.js";

function makeMessage<T extends ServerMessage["type"]>(
  type: T,
  payload: Extract<ServerMessage, { type: T }>["payload"]
): Extract<ServerMessage, { type: T }> {
  return {
    id: crypto.randomUUID(),
    type,
    version: PROTOCOL_VERSION,
    payload
  } as Extract<ServerMessage, { type: T }>;
}

export async function createServer() {
  const app = Fastify({ logger: true, bodyLimit: 64 * 1024 });

  await app.register(websocket, {
    options: { maxPayload: 16 * 1024 }
  });

  // Liveness only: confirms that the HTTP process is running.
  app.get("/health", async () => ({
    status: "ok",
    service: "star-frontier-universe",
    universeId: env.universeId,
    time: new Date().toISOString()
  }));

  // Readiness: performs a real, read-only Firestore request using Admin SDK.
  // Keep /health independent so a temporary database outage is distinguishable
  // from a process crash.
  app.get("/ready", async (_request, reply) => {
    if (!env.firebaseProjectId) {
      return reply.code(503).send({
        status: "not_ready",
        checks: { firestore: "not_configured" }
      });
    }

    try {
      await verifyFirestoreConnection();
      return {
        status: "ready",
        checks: { firestore: "reachable" }
      };
    } catch (error) {
      app.log.error({ err: error }, "Firestore readiness check failed");
      return reply.code(503).send({
        status: "not_ready",
        checks: { firestore: "unavailable" }
      });
    }
  });

  app.get("/version", async () => ({
    protocolVersion: PROTOCOL_VERSION,
    serviceVersion: "0.1.0"
  }));

  app.get("/ws", { websocket: true }, (socket) => {
    socket.on("message", (data) => {
      let raw: unknown;

      try {
        raw = JSON.parse(data.toString());
      } catch {
        socket.send(JSON.stringify(makeMessage("protocol:error", {
          code: "INVALID_JSON",
          message: "Message must contain valid JSON."
        })));
        return;
      }

      const parsed = parseClientMessage(raw);
      if (!parsed.ok) {
        socket.send(JSON.stringify(makeMessage("protocol:error", {
          code: "INVALID_MESSAGE",
          message: parsed.reason
        })));
        return;
      }

      if (parsed.message.type === "universe:hello") {
        socket.send(JSON.stringify(makeMessage("universe:welcome", {
          universeId: env.universeId,
          serverTime: new Date().toISOString(),
          capabilities: ["websocket-v1", "single-universe"]
        })));
        return;
      }

      socket.send(JSON.stringify(makeMessage("protocol:error", {
        code: "SESSION_NOT_AVAILABLE",
        message: "Session resume is not enabled yet."
      })));
    });
  });

  return app;
}
