import { type ILogEvent } from "./logger.events";
import { now } from "../../lib/time/now";

export type ILogLevel = "debug" | "info" | "warn" | "error";

/** Every log line names its event, so Loki queries stay stable when messages change. */
export interface ILogContext {
  event: ILogEvent;
  [field: string]: unknown;
}

export interface IAppLogger {
  debug: (message: string, context: ILogContext) => void;
  info: (message: string, context: ILogContext) => void;
  warn: (message: string, context: ILogContext) => void;
  error: (message: string, context: ILogContext) => void;
}

/** One JSON object per line. Warnings and errors go to stderr, the rest to stdout. */
export function formatLogLine(
  level: ILogLevel,
  message: string,
  context: ILogContext
): string {
  return `${JSON.stringify({ time: now(), level: level.toUpperCase(), msg: message, ...context })}\n`;
}

function write(level: ILogLevel, message: string, context: ILogContext): void {
  const line = formatLogLine(level, message, context);

  if (level === "warn" || level === "error") {
    process.stderr.write(line);

    return;
  }

  process.stdout.write(line);
}

export const logger: IAppLogger = {
  debug: (message, context) => {
    write("debug", message, context);
  },
  info: (message, context) => {
    write("info", message, context);
  },
  warn: (message, context) => {
    write("warn", message, context);
  },
  error: (message, context) => {
    write("error", message, context);
  },
};
