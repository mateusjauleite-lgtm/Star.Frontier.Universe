export const PROTOCOL_VERSION = 1 as const;

export type ClientMessage =
  | {
      id: string;
      type: "universe:hello";
      version: typeof PROTOCOL_VERSION;
      payload: { clientVersion: string };
    }
  | {
      id: string;
      type: "session:resume";
      version: typeof PROTOCOL_VERSION;
      payload: { sessionToken: string };
    };

export type ServerMessage =
  | {
      id: string;
      type: "universe:welcome";
      version: typeof PROTOCOL_VERSION;
      payload: {
        universeId: string;
        serverTime: string;
        capabilities: string[];
      };
    }
  | {
      id: string;
      type: "protocol:error";
      version: typeof PROTOCOL_VERSION;
      payload: { code: string; message: string };
    };

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseClientMessage(raw: unknown):
  | { ok: true; message: ClientMessage }
  | { ok: false; reason: string } {
  if (!isRecord(raw)) return { ok: false, reason: "Message must be a JSON object." };
  if (typeof raw.id !== "string" || raw.id.length < 1 || raw.id.length > 128) {
    return { ok: false, reason: "Message id is missing or invalid." };
  }
  if (raw.version !== PROTOCOL_VERSION) {
    return { ok: false, reason: "Unsupported protocol version." };
  }
  if (!isRecord(raw.payload)) return { ok: false, reason: "Message payload is invalid." };

  if (raw.type === "universe:hello" && typeof raw.payload.clientVersion === "string") {
    return {
      ok: true,
      message: {
        id: raw.id,
        type: "universe:hello",
        version: PROTOCOL_VERSION,
        payload: { clientVersion: raw.payload.clientVersion.slice(0, 64) }
      }
    };
  }

  if (raw.type === "session:resume" && typeof raw.payload.sessionToken === "string") {
    return {
      ok: true,
      message: {
        id: raw.id,
        type: "session:resume",
        version: PROTOCOL_VERSION,
        payload: { sessionToken: raw.payload.sessionToken.slice(0, 512) }
      }
    };
  }

  return { ok: false, reason: "Unknown message type or invalid payload." };
}
