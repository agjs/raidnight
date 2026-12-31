import { describe, expect, test } from "bun:test";
import { must } from "../../helpers/must";
import {
  applyAction,
  carryGroups,
  changedIds,
  groupNumbers,
  listedRoles,
  newProblems,
  optionsFor,
  partiesOf,
  playableRoles,
  problemsOf,
  swapOption,
  withPins,
  EditError,
} from "../../../src/lib/lineup-edit/lineup-edit";
import {
  type IEditPlayer,
  type IState,
} from "../../../src/lib/lineup-edit/lineup-edit.types";

const P = (
  id: string,
  name: string,
  cls: string,
  main: IEditPlayer["main"],
  second: IEditPlayer["second"] = null,
  canSwitch = false
): IEditPlayer => ({ id, name, cls, main, second, canSwitch });

const players = new Map<string, IEditPlayer>([
  ["1", P("1", "Tana", "Warrior", "melee", "tank", true)],
  ["2", P("2", "Bolt", "Priest", "healer")],
  ["3", P("3", "Ash", "Mage", "ranged")],
  ["4", P("4", "Rue", "Druid", "healer", "tank", true)],
  ["5", P("5", "Kip", "Rogue", "melee")],
  ["6", P("6", "Dune", "Hunter", "ranged")],
  ["7", P("7", "Quill", "Warlock", "ranged")],
]);

const needs = { tank: 1, healer: 2, damage: 3 };

// Tana tank (switch to melee), Bolt and Rue healers, Ash, Dune, Kip damage; Quill sits.
const base = (): IState => ({
  lineup: {
    "1": "tank",
    "2": "healer",
    "3": "ranged",
    "4": "healer",
    "5": "melee",
    "6": "ranged",
    "7": "out",
  },
  partyPins: new Map(),
});

describe("playable roles", () => {
  test("every role the class can play, the player's own roles first", () => {
    expect(playableRoles(must(players.get("1"), "player 1"))).toEqual([
      "melee",
      "tank",
    ]);
    // a damage-only Priest can be asked to heal; a Priest can never tank
    expect(playableRoles(P("9", "X", "Priest", "ranged"))).toEqual([
      "ranged",
      "healer",
    ]);
    expect(
      playableRoles(P("9", "X", "Priest", "healer", "tank", true))
    ).toEqual(["healer", "ranged"]);
    // a healing Druid who listed tank: those two first, then what the class can also play
    expect(playableRoles(must(players.get("4"), "player 4"))).toEqual([
      "healer",
      "tank",
      "melee",
      "ranged",
    ]);
  });

  test("the roles a player listed: the main one, and the second only when they would switch", () => {
    expect(listedRoles(P("9", "X", "Druid", "healer", "tank", true))).toEqual([
      "healer",
      "tank",
    ]);
    expect(listedRoles(P("9", "X", "Druid", "healer", "tank", false))).toEqual([
      "healer",
    ]);
  });

  test("a class the game does not have plays nothing", () => {
    expect(playableRoles(P("9", "X", "Bard", "healer"))).toEqual([]);
  });
});

describe("a leader's choice of role", () => {
  const priest = P("8", "Vex", "Priest", "ranged");
  const druid = P("9", "Moss", "Druid", "ranged");
  const withTwo = new Map<string, IEditPlayer>([
    ...players,
    ["8", priest],
    ["9", druid],
  ]);
  const state = (): IState => ({
    lineup: { ...base().lineup, "8": "ranged", "9": "out" },
    partyPins: new Map(),
  });

  test("a damage-only Priest moves to healer, whatever they listed", () => {
    const next = applyAction(state(), withTwo, "8", {
      kind: "move",
      role: "healer",
    });

    expect(next.lineup[8]).toBe("healer");
  });

  test("a sitting Druid is brought in as tank without a second spec", () => {
    const next = applyAction(state(), withTwo, "9", {
      kind: "bring",
      role: "tank",
    });

    expect(next.lineup[9]).toBe("tank");
  });

  test("a role the class cannot play stays refused", () => {
    expect(() =>
      applyAction(state(), withTwo, "8", { kind: "move", role: "tank" })
    ).toThrow("Vex cannot play tank");
    expect(() =>
      applyAction(state(), withTwo, "5", { kind: "move", role: "healer" })
    ).toThrow("Kip cannot play healer");
  });

  test("a swap puts each player in the other's role when the class can play it", () => {
    // Vex (Priest, ranged) and Bolt (Priest, healer) trade places
    const next = applyAction(state(), withTwo, "8", {
      kind: "swap",
      with: "2",
    });

    expect(next.lineup[8]).toBe("healer");
    expect(next.lineup[2]).toBe("ranged");
  });

  test("the options list the player's own roles first and mark the ones they did not list", () => {
    const moves = optionsFor(state(), withTwo, needs, "8").filter(
      (option) => option.action.kind === "move"
    );

    expect(
      moves.map((option) => [option.title, option.hint, option.note])
    ).toEqual([
      [
        "Move to healer",
        "Plays healer instead of ranged",
        "Not a role they listed",
      ],
    ]);

    const brings = optionsFor(state(), withTwo, needs, "9").map((option) => [
      option.title,
      option.note,
    ]);

    expect(brings).toEqual([
      ["Bring in as ranged", null],
      ["Bring in as tank", "Not a role they listed"],
      ["Bring in as healer", "Not a role they listed"],
      ["Bring in as melee", "Not a role they listed"],
    ]);
  });

  test("a listed second role, a sit-out and a group move carry no note", () => {
    const options = optionsFor(base(), players, needs, "1");
    const toMelee = must(
      options.find((option) => option.title === "Move to melee"),
      "the move to melee"
    );

    expect(toMelee.hint).toBe("Plays melee instead of tank");
    expect(options.every((option) => option.note === null)).toBe(true);
  });

  test("a swap into a role one of them did not list says whose", () => {
    const unlisted = swapOption(state(), withTwo, needs, "8", "2");

    expect(unlisted?.hint).toBe("They trade places on this boss");
    expect(unlisted?.note).toBe("Not a role Vex or Bolt listed");
    expect(swapOption(state(), withTwo, needs, "3", "6")?.note).toBeNull();
  });

  test("a move that fills a short group is not said to break it", () => {
    // two healers of three needed: a third is no break, though the group was short before
    const short = { tank: 1, healer: 3, damage: 3 };
    const toHealer = must(
      optionsFor(state(), withTwo, short, "8").find(
        (option) => option.title === "Move to healer"
      ),
      "the move to healer"
    );

    expect(problemsOf(state(), short)).toEqual([
      "leaves 2 healers of 3 needed",
    ]);
    expect(toHealer.breaks).toEqual([]);

    // one fewer healer makes the shortage worse: that is a break
    const before = state();
    const after = applyAction(before, withTwo, "2", { kind: "sit" });

    expect(newProblems(before, after, short)).toEqual([
      "leaves 1 healer of 3 needed",
    ]);
    expect(newProblems(after, before, short)).toEqual([]);
  });

  test("a pin to a role the player did not list is laid over the planner's line-up as it is", () => {
    // the planner seats Vex as ranged again; the leader's pin still makes them a healer
    const rebuilt = withPins(
      state().lineup,
      new Map([["8", { role: "healer", party: null }]])
    );

    expect(rebuilt.lineup[8]).toBe("healer");
    expect(problemsOf(rebuilt, needs)).toEqual([]);
    expect(partiesOf(rebuilt).flatMap((party) => party.members)).toContain("8");
  });
});

describe("needs", () => {
  test("a healer move that leaves one healer says so", () => {
    const next = applyAction(base(), players, "4", { kind: "sit" });

    expect(problemsOf(next, needs)).toEqual(["leaves 1 healer of 2 needed"]);
  });

  test("a full line-up has no problems", () => {
    expect(problemsOf(base(), needs)).toEqual([]);
  });

  test("a group over five is reported", () => {
    const s = base();
    const many: IState = {
      lineup: { ...s.lineup, "7": "ranged" },
      partyPins: new Map([
        ["1", 1],
        ["2", 1],
        ["3", 1],
        ["4", 1],
        ["5", 1],
        ["6", 1],
        ["7", 1],
      ]),
    };

    expect(
      problemsOf(many, needs).some((p) =>
        p.startsWith("group 1 would have 7 players")
      )
    ).toBe(true);
  });
});

describe("actions", () => {
  test("move to the second spec when switching is allowed", () => {
    const next = applyAction(base(), players, "1", {
      kind: "move",
      role: "melee",
    });

    expect(next.lineup[1]).toBe("melee");
  });

  test("a role the class cannot play is refused", () => {
    expect(() =>
      applyAction(base(), players, "2", { kind: "move", role: "tank" })
    ).toThrow(EditError);
    expect(() =>
      applyAction(base(), players, "1", { kind: "move", role: "healer" })
    ).toThrow("cannot play healer");
  });

  test("bring in a sitting player as a role they can play", () => {
    const next = applyAction(base(), players, "7", {
      kind: "bring",
      role: "ranged",
    });

    expect(next.lineup[7]).toBe("ranged");
    expect(() =>
      applyAction(base(), players, "7", { kind: "bring", role: "healer" })
    ).toThrow(EditError);
    expect(() =>
      applyAction(base(), players, "3", { kind: "bring", role: "ranged" })
    ).toThrow("already in the line-up");
  });

  test("swap two players: they trade slots, each must be able to play the other's", () => {
    const next = applyAction(base(), players, "3", { kind: "swap", with: "6" });

    expect(next.lineup[3]).toBe("ranged");
    expect(next.lineup[6]).toBe("ranged");
    expect(() =>
      applyAction(base(), players, "3", { kind: "swap", with: "5" })
    ).toThrow("Kip cannot play ranged");
    expect(() =>
      applyAction(base(), players, "2", { kind: "swap", with: "1" })
    ).toThrow("cannot play");
  });

  test("swap a playing player with a sitting one brings the other in", () => {
    const next = applyAction(base(), players, "3", { kind: "swap", with: "7" });

    expect(next.lineup[3]).toBe("out");
    expect(next.lineup[7]).toBe("ranged");
  });

  test("group move needs a group that exists", () => {
    const s = base(); // 6 playing: two groups

    expect(
      applyAction(s, players, "3", { kind: "group", party: 2 }).partyPins.get(
        "3"
      )
    ).toBe(2);
    expect(() =>
      applyAction(s, players, "3", { kind: "group", party: 3 })
    ).toThrow("no group 3");
  });

  test("sitting out drops a group pin", () => {
    const s: IState = { ...base(), partyPins: new Map([["3", 2]]) };

    expect(
      applyAction(s, players, "3", { kind: "sit" }).partyPins.has("3")
    ).toBe(false);
  });
});

describe("pins", () => {
  test("a pin overrides the automatic slot and keeps its group", () => {
    const auto = base().lineup;
    const s = withPins(
      auto,
      new Map([
        ["2", { role: "out", party: null }],
        ["7", { role: "healer", party: 1 }],
        ["99", { role: "tank", party: null }],
      ])
    );

    expect(s.lineup[2]).toBe("out");
    expect(s.lineup[7]).toBe("healer");
    expect(s.partyPins.get("7")).toBe(1);
    expect(99 in s.lineup).toBe(false);
  });

  test("changedIds lists exactly the players whose slot or group moved", () => {
    const before = base();
    const after = applyAction(carryGroups(before, before, "3"), players, "3", {
      kind: "sit",
    });

    expect(changedIds(before, after)).toEqual([3].map(String));
  });
});

describe("options", () => {
  test("a playing dual-spec player can move to their second spec, sit out, or change group", () => {
    const opts = optionsFor(base(), players, needs, "1").map((o) => o.title);

    expect(opts).toContain("Move to melee");
    expect(opts).not.toContain("Move to tank"); // already the tank
    expect(opts).toContain("Sit out this boss");
    expect(opts).toContain("Move to group 2");
  });

  test("options carry what they break", () => {
    const opts = optionsFor(base(), players, needs, "4");
    const sit = must(
      opts.find((o) => o.title === "Sit out this boss"),
      "the sit-out option"
    );

    expect(sit.breaks).toEqual(["leaves 1 healer of 2 needed"]);
    const toTank = must(
      opts.find((o) => o.title === "Move to tank"),
      "the move-to-tank option"
    );

    expect(toTank.breaks).toEqual(["leaves 1 healer of 2 needed"]);
  });

  test("a sitting player is offered only roles they can play", () => {
    const titles = optionsFor(base(), players, needs, "7").map((o) => o.title);

    expect(titles).toEqual(["Bring in as ranged"]);
  });

  test("a problem the boss already has is not blamed on a change that leaves it as it was", () => {
    // Bolt sits, so healers are already short; Quill comes in, so there are two groups. Moving Rue between groups breaks nothing new.
    const short: IState = {
      lineup: { ...base().lineup, "2": "out", "7": "ranged" },
      partyPins: new Map(),
    };
    const group = must(
      optionsFor(short, players, needs, "4").find(
        (o) => o.title === "Move to group 2"
      ),
      "the move-to-group-2 option"
    );

    expect(group.breaks).toEqual([]);
  });

  test("swap option names both players and what it breaks", () => {
    const opt = swapOption(base(), players, needs, "3", "2");

    expect(opt).toBeNull(); // a ranged player cannot be healer
    expect(swapOption(base(), players, needs, "1", "5")).toBeNull(); // Kip cannot tank
    expect(swapOption(base(), players, needs, "3", "6")?.title).toBe(
      "Swap Ash and Dune"
    );
  });
});

// A change as the service makes it: every other player is carried in their group first.
const act = (
  state: IState,
  pl: ReadonlyMap<string, IEditPlayer>,
  id: string,
  action: Parameters<typeof applyAction>[3]
) => applyAction(carryGroups(state, state, id), pl, id, action);

const groupOfEach = (state: IState) => Object.fromEntries(groupNumbers(state));

describe("group moves never shuffle other players", () => {
  test("a move to a group with room changes only the mover", () => {
    const before = base();
    const after = act(before, players, "3", { kind: "group", party: 2 });

    expect(changedIds(before, after)).toEqual([3].map(String));
    expect(groupNumbers(after).get("3")).toBe(2);
  });

  test("a sit-out that empties a group keeps the others in their groups", () => {
    const before = act(base(), players, "4", { kind: "group", party: 2 }); // Rue alone in group 2
    const after = act(before, players, "3", { kind: "sit" });

    expect(changedIds(before, after)).toEqual([3].map(String));
    expect(groupNumbers(after).get("4")).toBe(2);
  });

  const pid = (n: number) => String(n).padStart(2, "0");

  const tenRanged = (): { pl: Map<string, IEditPlayer>; state: IState } => {
    const pl = new Map<string, IEditPlayer>(
      Array.from({ length: 10 }, (_, i) => [
        pid(i + 1),
        P(pid(i + 1), `R${i + 1}`, "Mage", "ranged"),
      ])
    );
    const state: IState = {
      lineup: Object.fromEntries(
        Array.from({ length: 10 }, (_, i) => [pid(i + 1), "ranged" as const])
      ),
      partyPins: new Map(),
    };

    return { pl, state };
  };

  test("a full group takes the mover only with a named swap partner", () => {
    const { pl, state } = tenRanged();

    expect(groupOfEach(state)["01"]).toBe(1);
    expect(groupOfEach(state)["06"]).toBe(2);
    expect(() => act(state, pl, "01", { kind: "group", party: 2 })).toThrow(
      "group 2 is full"
    );
    expect(() =>
      act(state, pl, "01", { kind: "group", party: 2, swapWith: "03" })
    ).toThrow("not in group 2");
  });

  test("a swap moves exactly the mover and the named partner, and nobody else", () => {
    const { pl, state } = tenRanged();
    const after = act(state, pl, "01", {
      kind: "group",
      party: 2,
      swapWith: "06",
    });

    expect(changedIds(state, after)).toEqual(["01", "06"]);
    expect(groupNumbers(after).get("01")).toBe(2);
    expect(groupNumbers(after).get("06")).toBe(1);

    for (const id of ["02", "03", "04", "05", "07", "08", "09", "10"]) {
      expect(groupNumbers(after).get(id)).toBe(groupNumbers(state).get(id));
    }
  });

  test("a full group is offered as one swap per member, never as a plain move", () => {
    const { pl, state } = tenRanged();
    const opts = optionsFor(
      state,
      pl,
      { tank: 0, healer: 0, damage: 0 },
      "01"
    ).filter((o) => o.action.kind === "group");

    expect(opts.map((o) => o.title)).toEqual([
      "Move to group 2, swap with R6",
      "Move to group 2, swap with R7",
      "Move to group 2, swap with R8",
      "Move to group 2, swap with R9",
      "Move to group 2, swap with R10",
    ]);
    expect(partiesOf(state)).toHaveLength(2);
  });
});

describe("groups built from what the characters bring", () => {
  const character = (
    cls: string,
    mainRole: IEditPlayer["main"],
    spec: string
  ) => ({
    cls,
    mainRole,
    spec,
    secondRole: null,
    secondSpec: null,
    talents: null,
  });
  const characters = new Map([
    ["t1", character("Warrior", "tank", "protection")],
    ["m1", character("Rogue", "melee", "combat")],
    ["m2", character("Rogue", "melee", "combat")],
    ["m3", character("Warrior", "melee", "fury")],
    ["m4", character("Paladin", "melee", "retribution")],
    ["r1", character("Mage", "ranged", "fire")],
    ["r2", character("Priest", "ranged", "shadow")],
    ["h1", character("Priest", "healer", "holy")],
    ["h2", character("Druid", "healer", "restoration")],
    ["h3", character("Shaman", "healer", "restoration")],
  ]);
  const lineup = Object.fromEntries(
    [...characters].map(([id, entry]) => [id, entry.mainRole] as const)
  );
  const state = (): IState => withPins(lineup, new Map(), characters);
  const groupOf = (from: IState, id: string) =>
    must(
      partiesOf(from).find((party) => party.members.includes(id)),
      `the group of ${id}`
    );

  test("the shaman and the Shadow priest sit with the healers, the paladin with the tank", () => {
    expect(groupOf(state(), "h3").members.sort()).toEqual([
      "h1",
      "h2",
      "h3",
      "r1",
      "r2",
    ]);
    expect(groupOf(state(), "t1").reason).toContain("Devotion Aura");
  });

  test("a leader's swap moves only the two players, and each group's buffs follow who is in it now", () => {
    const editPlayers = new Map(
      [...characters].map(([id, entry]) => [
        id,
        P(id, id, entry.cls, entry.mainRole),
      ])
    );
    const before = state();
    const tanksGroup = groupOf(before, "t1").number;
    const after = act(before, editPlayers, "h3", {
      kind: "group",
      party: tanksGroup,
      swapWith: "m1",
    });

    expect(changedIds(before, after).sort()).toEqual(["h3", "m1"]);
    expect(groupOf(after, "h3").number).toBe(tanksGroup);
    expect(groupOf(before, "h1").reason).toContain("Mana Spring Totem");
    // the healers lost their shaman, and the shaman's totem now stands with the paladin
    expect(groupOf(after, "h1").reason).not.toContain("Mana Spring Totem");
    expect(groupOf(after, "h3").reason).toContain("Mana Spring Totem");
  });
});
