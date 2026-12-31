/*
 * The old Organize address. A raid is run from its own page now, so a link to it opens that raid with the leader's
 * drawer, and a link to no raid opens the list of raids.
 */
import { Navigate } from "react-router-dom";

import { useOrganizeTarget } from "@/features/lead/components/Organize/Organize.hooks";

export function Organize() {
  return <Navigate to={useOrganizeTarget()} replace />;
}

export default Organize;
