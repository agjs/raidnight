import { type ICharacterRow } from "../../api/raids";
import { decisionsAbout } from "../../api/standing";

export interface IWhyView {
  title: string;
  paragraphs: string[];
  raidId: string | null;
}

// The newest roster decision about this character (else the newest decision), explained with the same service the site uses.
export async function whyFor(
  character: ICharacterRow
): Promise<IWhyView | null> {
  const decisions = await decisionsAbout(character.id);
  // a roster decision answers "why was I picked or benched"; a drop is shown on the site with its own "Why?"
  const latest =
    decisions.find((decision) => decision.kind === "roster") ?? decisions.at(0);

  if (latest === undefined) {
    return null;
  }

  return {
    title: latest.title,
    paragraphs: latest.paragraphs,
    raidId: latest.raidId,
  };
}
