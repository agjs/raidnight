/**
 * The heading of a page section, and `SectionCount`, the number after it. Their look is closed.
 */
import {
  sectionTitleCountVariants,
  sectionTitleVariants
} from "./SectionTitle.constants";
import type {
  ISectionCountProps,
  ISectionTitleProps
} from "./SectionTitle.types";

export function SectionTitle({
  as: Tag = "h2",
  flush,
  ...rest
}: ISectionTitleProps) {
  return <Tag className={sectionTitleVariants({ flush })} {...rest} />;
}

export function SectionCount(props: ISectionCountProps) {
  return <span className={sectionTitleCountVariants()} {...props} />;
}

export default SectionTitle;
