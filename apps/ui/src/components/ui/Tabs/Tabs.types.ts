import type { ComponentPropsWithoutRef } from "react";

import type { VariantProps } from "class-variance-authority";

import type {
  ButtonAttributes,
  LinkAttributes
} from "@/components/ui/Button/index";

import type { tabVariants, tabsVariants } from "./Tabs.constants";

export type TabsTag = "nav" | "div";

export type ITabsProps = Omit<
  ComponentPropsWithoutRef<"nav">,
  "className" | "style"
> &
  VariantProps<typeof tabsVariants> & {
    as?: TabsTag;
  };

export type ITabProps = ButtonAttributes & VariantProps<typeof tabVariants>;

export type ITabLinkProps = LinkAttributes & {
  /** The page of the app the tab opens. */
  to: string;
  /** Whether this is the open tab; it is then the current page to a screen reader. */
  on?: boolean;
};

export type ITabCountProps = Omit<
  ComponentPropsWithoutRef<"span">,
  "className" | "style"
>;
