import { db } from "../../clients/postgres/connection";
import * as schema from "../../clients/postgres/schema";
import { logger } from "../../config/logger";
import { getErrorMessage } from "../errors";
import type { IAuditEventInput, IAuditWriteResult } from "./audit-log.types";

/**
 * Append-only audit writes. Fire-and-forget by design: callers write `void auditLogService.record(...)` after the
 * change succeeds. A failed insert is logged and never thrown, so a flaky audit table cannot fail a real request.
 */
export class AuditLogService {
  async record(event: IAuditEventInput): Promise<IAuditWriteResult> {
    try {
      await db()
        .insert(schema.auditLog)
        .values({
          userId: event.userId,
          communityId: event.communityId ?? null,
          action: event.action,
          resource: event.resource ?? null,
          metadata: event.metadata ?? {},
        });

      return { success: true };
    } catch (error: unknown) {
      logger.error("Audit log write failed", {
        event: "audit_log_write_failed",
        action: event.action,
        userId: event.userId,
        error: getErrorMessage(error),
      });

      return { success: false };
    }
  }
}

export const auditLogService = new AuditLogService();
