/* Server answers behind the player's own page, as view types. */
import type { IMyPageBody } from "@/lib/calendar/Calendar.types";
import type { ICharacter } from "@/lib/character/Character.types";
import { outcomeText, shortOutcome } from "@/lib/raid/Outcome.utils";
import { localDate } from "@/lib/time/dates.local";

import type {
  IDecision,
  IMyMessagesBody,
  IMyPage,
  IPastRaid,
  IRangedAverageBody,
  IWhyAnswer,
  IWhyBody
} from "@/features/you/You.types";

export function toMyPage(
  page: IMyPageBody,
  ranged: IRangedAverageBody,
  messages: IMyMessagesBody,
  character: ICharacter
): IMyPage {
  const facts = page.facts;

  return {
    character,
    usualMinutes: page.usualMinutes,
    attended: { attended: facts?.attended ?? 0, of: facts?.of ?? 0 },
    benchedCount: facts?.benched ?? 0,
    noShows: facts?.noShows ?? 0,
    lateCancels: facts?.lateCancels ?? 0,
    messagesOff: messages.off,
    gear: {
      score: facts?.gear ?? 0,
      roleAverage: ranged.average,
      role: ranged.role
    },
    past: page.past.map((p): IPastRaid => ({
      raidId: p.raidId,
      date: localDate(new Date(p.startsAt)),
      raidName: p.name,
      outcome: outcomeText(p.result, p.sitOuts, p.bosses),
      shortLabel: shortOutcome(p.result, p.sitOuts)
    })),
    decisions: page.decisions.map((d): IDecision => ({
      id: d.id,
      title: d.title,
      body: d.paragraphs.join(" ")
    }))
  };
}

export function toWhyAnswer(why: IWhyBody): IWhyAnswer {
  return {
    title: why.title,
    paragraphs: why.paragraphs,
    numbers: why.numbers
  };
}
