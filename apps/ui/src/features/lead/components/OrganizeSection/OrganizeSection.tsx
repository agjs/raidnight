// One numbered step of the raid: its title, what state it is in, a quiet line on how it works, and its toolbar.
import { Fragment } from "react";

import { SectionTitle } from "@/components/ui/SectionTitle/index";

import {
  ORG_HOW,
  ORG_N,
  ORG_NOTICE,
  ORG_SEC,
  ORG_STATE,
  ORG_TEXT,
  ORG_TOOLS
} from "@/features/lead/components/OrganizeSection/OrganizeSection.constants";
import { useOrganizeSection } from "@/features/lead/components/OrganizeSection/OrganizeSection.hooks";
import type {
  IOrganizeRichTextProps,
  IOrganizeSectionProps
} from "@/features/lead/components/OrganizeSection/OrganizeSection.types";

function RichText({ parts }: IOrganizeRichTextProps) {
  return parts.map(({ key, part }) =>
    part.isBold ? (
      <b key={key}>{part.text}</b>
    ) : (
      <Fragment key={key}>{part.text}</Fragment>
    )
  );
}

export function OrganizeSection(props: IOrganizeSectionProps) {
  const view = useOrganizeSection(props);

  return (
    <section className={ORG_SEC}>
      <span className={ORG_N}>{view.n}</span>
      <div className={ORG_TEXT}>
        <SectionTitle flush>{view.title}</SectionTitle>
        <p className={ORG_STATE}>
          <RichText parts={view.parts} />
        </p>
        {view.how !== null && <p className={ORG_HOW}>{view.how}</p>}
        {view.notice !== undefined && (
          <div className={ORG_NOTICE}>{view.notice}</div>
        )}
      </div>
      <div className={ORG_TOOLS}>{view.children}</div>
    </section>
  );
}

export default OrganizeSection;
