import { IntegrationError } from "../../clients/http/integration-errors";
import {
  type IFight,
  type IActor,
  type IRankedRow,
  type IReportRef,
  type IReportSummary,
} from "./wcl-map.types";
import { arrayOf, isRecord, numberOrNull, valuesOf } from "./wcl-json.utils";

export function parseReportSummary(json: unknown): IReportSummary {
  if (!isRecord(json) || typeof json.code !== "string") {
    throw new IntegrationError("not_found", "Warcraft Logs: no such report");
  }

  const masterData = isRecord(json.masterData) ? json.masterData : {};

  return {
    code: json.code,
    title: typeof json.title === "string" ? json.title : "",
    startTime: numberOrNull(json.startTime) ?? 0,
    endTime: numberOrNull(json.endTime) ?? 0,
    fights: arrayOf(json.fights).flatMap((fight) => fightOf(fight)),
    actors: arrayOf(masterData.actors).flatMap((actor) => actorOf(actor)),
  };
}

function fightOf(value: unknown): IFight[] {
  if (!isRecord(value)) {
    return [];
  }

  const encounterId = numberOrNull(value.encounterID);

  if (
    encounterId === null ||
    encounterId === 0 ||
    typeof value.name !== "string"
  ) {
    return [];
  }

  return [
    {
      encounterId,
      name: value.name,
      kill: value.kill === true,
      fightPercentage: numberOrNull(value.fightPercentage),
    },
  ];
}

function actorOf(value: unknown): IActor[] {
  if (!isRecord(value) || typeof value.name !== "string") {
    return [];
  }

  const id = numberOrNull(value.id);

  return id === null ? [] : [{ id, name: value.name }];
}

/*
 * The rankings JSON: one entry per encounter, with the characters listed under each role. The exact shape
 * is ASSUMED (data[].encounter, data[].roles[role].characters[]) until a real report has been read.
 */
export function parseRankings(json: unknown): IRankedRow[] {
  const data = isRecord(json) ? json.data : undefined;

  return Array.isArray(data)
    ? data.flatMap((entry) => rankingsOfEncounter(entry))
    : [];
}

function rankingsOfEncounter(entry: unknown): IRankedRow[] {
  if (!isRecord(entry) || !isRecord(entry.encounter)) {
    return [];
  }

  const encounterId = numberOrNull(entry.encounter.id);
  const encounterName = entry.encounter.name;

  return encounterId === null || typeof encounterName !== "string"
    ? []
    : valuesOf(entry.roles).flatMap((role) =>
        charactersOf(role).flatMap((character) =>
          rankingOf(character, encounterName, encounterId)
        )
      );
}

function charactersOf(role: unknown): unknown[] {
  return arrayOf(isRecord(role) ? role.characters : undefined);
}

function rankingOf(
  character: unknown,
  encounterName: string,
  encounterId: number
): IRankedRow[] {
  if (!isRecord(character) || typeof character.name !== "string") {
    return [];
  }

  return [
    {
      encounterName,
      encounterId,
      name: character.name,
      rankPercent: numberOrNull(character.rankPercent),
      amount: numberOrNull(character.amount),
    },
  ];
}

// The character's recent reports, from characterData.character.recentReports.data. Unknown shape: none.
export function parseRecentReports(json: unknown): IReportRef[] {
  const recentReports = isRecord(json) ? json.recentReports : undefined;
  const data = isRecord(recentReports) ? recentReports.data : undefined;

  return arrayOf(data).flatMap((report) => reportRefOf(report));
}

function reportRefOf(value: unknown): IReportRef[] {
  if (!isRecord(value) || typeof value.code !== "string") {
    return [];
  }

  const startTime = numberOrNull(value.startTime);
  const endTime = numberOrNull(value.endTime);

  return startTime === null || endTime === null
    ? []
    : [{ code: value.code, startTime, endTime }];
}
