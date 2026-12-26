/** The new community's address, which is all the app needs to open it. */
export function toCreatedCommunity(made: { slug: string }): { slug: string } {
  return { slug: made.slug };
}
