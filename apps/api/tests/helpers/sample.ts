import { and, db, eq, SAMPLE_SLUG, schema } from "./db";
import { must } from "./must";

export async function sampleCommunity() {
  const [row] = await db()
    .select()
    .from(schema.communities)
    .where(eq(schema.communities.slug, SAMPLE_SLUG));

  return row;
}

export async function membership(userId: string) {
  const community = await sampleCommunity();
  const [row] = await db()
    .select()
    .from(schema.memberships)
    .where(
      and(
        eq(
          schema.memberships.communityId,
          must(community, "the sample community").id
        ),
        eq(schema.memberships.userId, userId)
      )
    );

  return row ?? null;
}

export const inviteCode = async () =>
  must(await sampleCommunity(), "the sample community").inviteCode;
