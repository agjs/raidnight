import createClient from "openapi-fetch";

import { ApiError } from "@/lib/api/ApiError";
import { communityHeader, failOnError } from "@/lib/api/client.middleware";
import type { HttpFetch } from "@/lib/api/client.types";

import type { paths as IPaths } from "./schema";

export function createApiClient(baseUrl = "", fetchImpl?: HttpFetch) {
  const client = createClient<IPaths>({
    baseUrl,
    credentials: "include",
    ...(fetchImpl ? { fetch: fetchImpl } : {})
  });

  client.use(communityHeader, failOnError);

  return client;
}

/** The data of a typed call. The failure path is already an ApiError thrown by the middleware above. */
export async function unwrap<T>(request: Promise<{ data?: T }>): Promise<T> {
  const { data } = await request;

  if (data === undefined) {
    throw new ApiError(0, "Request failed");
  }

  return data;
}
