import type { IRulesDoc } from "@/features/lead/Lead.types";

/** The top-level blocks of the document, in the order they are written. */
export function useRulesDocBlocks(doc: IRulesDoc): IRulesDoc["content"] {
  return doc.content;
}
