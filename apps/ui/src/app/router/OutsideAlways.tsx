import { useParams, useSearchParams } from "react-router-dom";

import { Leave } from "@/app/router/Leave";

/**
 * A community's own page has one address for every reader, so it is never a page of the community you are in:
 * opened from inside one, it goes to `/communities/<slug>`.
 */
export function OutsideAlways() {
  const { slug = "" } = useParams();
  const [params] = useSearchParams();
  const query = new URLSearchParams(params).toString();
  const path = `/communities/${encodeURIComponent(slug)}`;

  return <Leave to={query === "" ? path : `${path}?${query}`} />;
}
