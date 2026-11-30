import Fastify from "fastify";
import websocket from "@fastify/websocket";
import { env } from "../config/env.js";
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

  app.get("/health", async () => ({
    status: "ok",
    service: "star-frontier-universe",
    universeId: env.universeId,
    time: new Date().toISOString()
  }));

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
