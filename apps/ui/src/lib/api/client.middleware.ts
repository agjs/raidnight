import type { Middleware } from "openapi-fetch";

import { ApiError } from "@/lib/api/ApiError";
import { messageFromBody } from "@/lib/api/ApiError.utils";
import { currentSlug } from "@/lib/community/community.path";

/** Names the community of the page the request comes from, so the server knows where the caller is acting. */
export const communityHeader: Middleware = {
  onRequest({ request }) {
    const slug = currentSlug();

    if (slug !== null && slug !== "") {
      request.headers.set("x-community", slug);
    }

    return request;
  }
};

/** Turns every non-2xx answer into an ApiError. The body is read once here, so callers never parse it. */
export const failOnError: Middleware = {
  async onResponse({ response }) {
    if (response.ok) {
      return undefined;
    }

    const body: unknown = await response.json().catch(() => null);

    throw new ApiError(response.status, messageFromBody(body));
  }
};
