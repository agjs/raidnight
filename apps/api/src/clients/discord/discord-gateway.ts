import { ApiErrors, getErrorMessage } from "../../lib/errors";
import { API_ROOT } from "./discord-client.constants";
import { logger } from "../../config/logger";
import { fieldOf, hasText } from "../http/values.utils";
import { sleep } from "../http/sleep.utils";
import { now } from "../../lib/time/now";

/*
 * A small gateway client: one WebSocket, heartbeats, identify, and a reconnect after any drop.
 * No resume: after a reconnect the bot identifies again, which is enough for DMs and button presses.
 */
export interface IGatewayOptions {
  token: string;
  intents: number;
  onDispatch: (type: string, data: unknown) => void;
  log?: (message: string) => void;
}

interface IGatewayMessage {
  op: number;
  s?: number | null;
  t?: string;
  d?: unknown;
}

const OP_DISPATCH = 0;
const OP_HEARTBEAT = 1;
const OP_IDENTIFY = 2;
const OP_RECONNECT = 7;
const OP_INVALID_SESSION = 9;
const OP_HELLO = 10;

const DEFAULT_HEARTBEAT_MS = 41_250;
const RECONNECT_DELAY_MS = 5_000;

const IDENTIFY_PROPERTIES = {
  os: "linux",
  browser: "raid-planner",
  device: "raid-planner",
};

function logNotice(message: string): void {
  logger.info(message, { event: "discord.gateway.notice" });
}

function describeFailure(err: unknown): string {
  return err instanceof Error ? err.message : getErrorMessage(err);
}

function isGatewayMessage(value: unknown): value is IGatewayMessage {
  return typeof fieldOf(value, "op") === "number";
}

function heartbeatIntervalMs(hello: unknown): number {
  return Number(fieldOf(hello, "heartbeat_interval") ?? DEFAULT_HEARTBEAT_MS);
}

async function gatewayUrl(token: string): Promise<string> {
  const res = await fetch(new URL("gateway/bot", API_ROOT), {
    signal: AbortSignal.timeout(15_000),
    headers: { authorization: `Bot ${token}` },
  });

  if (!res.ok) {
    throw ApiErrors.internal(`gateway lookup failed with ${res.status}`);
  }

  const url = fieldOf(await res.json(), "url");

  if (typeof url !== "string") {
    throw ApiErrors.internal("gateway lookup returned no url");
  }

  return url;
}

export function startGateway(options: IGatewayOptions): { stop: () => void } {
  const log = options.log ?? logNotice;
  // read through a function, so the loop's checks are not narrowed to the initial value
  const lifecycle = { stopped: false };
  const isStopped = (): boolean => lifecycle.stopped;
  let socket: WebSocket | null = null;
  let heartbeat: ReturnType<typeof setInterval> | null = null;
  // the last sequence number Discord sent; heartbeats echo it back
  let sequence: number | null = null;

  function closeSocket(): void {
    if (heartbeat) {
      clearInterval(heartbeat);
    }

    heartbeat = null;

    try {
      socket?.close();
    } catch {
      // already closed
    }

    socket = null;
  }

  function sendHeartbeat(current: WebSocket): void {
    current.send(JSON.stringify({ op: OP_HEARTBEAT, d: sequence }));
  }

  function identify(current: WebSocket): void {
    current.send(
      JSON.stringify({
        op: OP_IDENTIFY,
        d: {
          token: options.token,
          intents: options.intents,
          properties: IDENTIFY_PROPERTIES,
        },
      })
    );
  }

  function onHello(current: WebSocket, hello: unknown): void {
    heartbeat = setInterval(() => {
      sendHeartbeat(current);
    }, heartbeatIntervalMs(hello));
    identify(current);
  }

  function handleMessage(current: WebSocket, message: IGatewayMessage): void {
    if (typeof message.s === "number") {
      sequence = message.s;
    }

    if (message.op === OP_HELLO) {
      onHello(current, message.d);
    } else if (message.op === OP_DISPATCH && hasText(message.t)) {
      options.onDispatch(message.t, message.d);
    } else if (message.op === OP_HEARTBEAT) {
      sendHeartbeat(current);
    } else if (
      message.op === OP_RECONNECT ||
      message.op === OP_INVALID_SESSION
    ) {
      current.close();
    }
  }

  function parseMessage(raw: unknown): IGatewayMessage | null {
    const parsed: unknown = JSON.parse(String(raw));

    return isGatewayMessage(parsed) ? parsed : null;
  }

  // Resolves when this socket closes, so the loop can reconnect.
  function session(url: string): Promise<void> {
    return new Promise((resolve) => {
      const current = new WebSocket(url);

      socket = current;
      // a fresh identify starts a new session: the old sequence number must not be sent in its heartbeats
      sequence = null;

      current.addEventListener("message", (event) => {
        const message = parseMessage(event.data);

        if (message) {
          handleMessage(current, message);
        }
      });
      current.addEventListener("close", (event) => {
        log(`${now()} gateway closed: ${event.code}`);
        closeSocket();
        resolve();
      });
      current.addEventListener("error", () => {
        current.close();
      });
    });
  }

  async function connectOnce(): Promise<void> {
    try {
      await session(`${await gatewayUrl(options.token)}/?v=10&encoding=json`);
    } catch (err) {
      log(`gateway: ${describeFailure(err)}`);
    }
  }

  async function connectLoop(): Promise<void> {
    while (!isStopped()) {
      await connectOnce();

      if (!isStopped()) {
        await sleep(RECONNECT_DELAY_MS);
      }
    }
  }

  void connectLoop();

  return {
    stop: () => {
      lifecycle.stopped = true;
      closeSocket();
    },
  };
}
