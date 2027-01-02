import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { TeamPlayerFrame } from "@/features/raid/components/TeamPlayerFrame/TeamPlayerFrame";
import type { ITeamsEdit } from "@/features/raid/components/TeamsBoard/TeamsBoard.types";

const noop = () => undefined;
const EDIT: ITeamsEdit = {
  held: null,
  over: null,
  isDragging: false,
  onPick: noop,
  onDragStart: noop,
  onDragEnd: noop,
  setOver: noop,
  onPut: noop,
  onSwap: noop,
  onFill: noop
};

const htmlFor = (edit: ITeamsEdit | null) =>
  renderToStaticMarkup(
    <TeamPlayerFrame
      player={{
        id: "1",
        name: "Ann",
        cls: "Druid",
        role: "healer",
        tentative: false,
        isYou: false
      }}
      edit={edit}
    />
  );

test("a leader can drag and press a player, a reader only sees them", () => {
  expect(htmlFor(EDIT)).toContain('draggable="true"');
  expect(htmlFor(null)).toContain("Ann");
  expect(htmlFor(null)).not.toContain("<button");
});
