import type { paths as IPaths } from "@/lib/api/schema";

/** The request function the client sends with. The browser default is used unless a caller supplies one. */
export type HttpFetch = (request: Request) => Promise<Response>;

/** What a GET of the path answers. */
export type GetBody<P extends keyof IPaths> = IPaths[P] extends {
  get: { responses: { 200: { content: { "application/json": infer B } } } };
}
  ? B
  : never;
