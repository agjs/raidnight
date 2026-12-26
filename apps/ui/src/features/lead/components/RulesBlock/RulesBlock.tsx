/**
 * One block of a rules document: a paragraph, or a bulleted or numbered list whose items hold further blocks.
 */
import { useRulesBlockView } from "@/features/lead/components/RulesBlock/RulesBlock.hooks";
import type { IRulesBlockProps } from "@/features/lead/components/RulesBlock/RulesBlock.types";
import { RulesInline } from "@/features/lead/components/RulesInline/index";
import { keyedNodes } from "@/features/lead/components/RulesView/RulesView.utils";

export function RulesBlock({ block }: IRulesBlockProps) {
  const view = useRulesBlockView(block);

  if (view.kind === "paragraph") {
    const inlines = keyedNodes(view.inlines).map(({ key, node }) => (
      <RulesInline key={key} inline={node} />
    ));

    return <p>{inlines}</p>;
  }

  const items = keyedNodes(view.items).map(({ key, node: children }) => {
    const childBlocks = keyedNodes(children).map(({ key: childKey, node }) => (
      <RulesBlock key={childKey} block={node} />
    ));

    return <li key={key}>{childBlocks}</li>;
  });

  if (view.ordered) {
    return <ol>{items}</ol>;
  }

  return <ul>{items}</ul>;
}

export default RulesBlock;
