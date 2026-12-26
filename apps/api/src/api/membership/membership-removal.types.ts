/*
 * Removing a member from the community, or a member leaving it. Their sessions end, they leave every upcoming raid
 * (through the drop-out service, so replacements and notices run), and they cannot sign in again without a new
 * invite. A removed member gets one last notice saying who removed them. Each of their characters gets a decision
 * saying what happened. Past attendance rows stay. An admin can restore a removed member, who then signs in as before.
 */
export type Departure = { how: "removed"; byName: string } | { how: "left" };
