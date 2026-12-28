/*
 * Leader edits to a boss line-up. Pure: the line-up in, the new line-up and the problems it causes out.
 * This module is the one import path; the parts live in lineup-edit.state, .actions and .options.
 */
export { EditError } from "./lineup-edit.errors";
export { applyAction } from "./lineup-edit.actions";
export { optionsFor, swapOption } from "./lineup-edit.options";
export {
  carryGroups,
  changedIds,
  groupNumbers,
  listedRoles,
  newProblemEntries,
  newProblems,
  partiesOf,
  partyCountOf,
  playableRoles,
  playingOf,
  problemsOf,
  withPins,
} from "./lineup-edit.state";
