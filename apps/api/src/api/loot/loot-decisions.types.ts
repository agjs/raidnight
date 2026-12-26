export interface IDecisionInput {
  raidId: string;
  kind: string;
  subjectCharacterId?: string;
  record: Record<string, unknown>;
}
