import type { AUDIT_ACTIONS } from "./audit-log.constants";

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];

export interface IAuditWriteResult {
  success: boolean;
}

export interface IAuditEventInput {
  /** The acting user. null when the action has no known actor. */
  userId: string | null;
  action: AuditAction;
  /** The community the change belongs to, when there is one. */
  communityId?: string | null;
  /** The thing changed, e.g. `raid:<id>`. */
  resource?: string;
  /** Small structured payload: ids and counts. Never personal data. */
  metadata?: Record<string, unknown>;
}
