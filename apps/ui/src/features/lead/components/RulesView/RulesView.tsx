/**
 * A rules document shown as text. Built from the document's own tree, so nothing stored is ever used as HTML.
 */
import { PROSE_CLASS } from "@/features/lead/Lead.constants";
import { RulesBlock } from "@/features/lead/components/RulesBlock/index";
import { useRulesDocBlocks } from "@/features/lead/components/RulesView/RulesView.hooks";
import type { IRulesViewProps } from "@/features/lead/components/RulesView/RulesView.types";
import { keyedNodes } from "@/features/lead/components/RulesView/RulesView.utils";

export function RulesView({ doc }: IRulesViewProps) {
  const blocks = useRulesDocBlocks(doc);
  const items = keyedNodes(blocks).map(({ key, node }) => (
    <RulesBlock key={key} block={node} />
  ));

  return <div className={PROSE_CLASS}>{items}</div>;
}

export default RulesView;
