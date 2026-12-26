/** A database address for a log line: host, port and database, never the user or password. */
export function databaseName(url: string): string {
  try {
    const parsed = new URL(url);
    const port = parsed.port === "" ? "" : `:${parsed.port}`;

    return `${parsed.hostname}${port}${parsed.pathname}`;
  } catch {
    return "the database";
  }
}
