/**
 * A heading row with the area's actions at its right: `Toolbar` and, inside it, `ToolbarTools`.
 * `Cluster` is a plain row of buttons that wraps. Their look is closed: no `className`, no `style`.
 */
import {
  clusterVariants,
  toolbarToolsVariants,
  toolbarVariants
} from "./Toolbar.constants";
import type {
  IClusterProps,
  IToolbarProps,
  IToolbarToolsProps
} from "./Toolbar.types";

export function Toolbar({ align, gap, sticky, ...rest }: IToolbarProps) {
  return <div className={toolbarVariants({ align, gap, sticky })} {...rest} />;
}

export function ToolbarTools(props: IToolbarToolsProps) {
  return <div className={toolbarToolsVariants()} {...props} />;
}

export function Cluster({ justify, gap, ...rest }: IClusterProps) {
  return <div className={clusterVariants({ justify, gap })} {...rest} />;
}

export default Toolbar;
