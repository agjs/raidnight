import { useCallback, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Tab, TabCount, TabLink, Tabs } from "./Tabs";

const meta = {
  title: "UI/Tabs",
  component: Tabs,
  args: {
    "aria-label": "Raid",
    children: (
      <>
        <Tab on>Line-up</Tab>
        <Tab>
          Signed up <TabCount>18</TabCount>
        </Tab>
        <Tab>Loot</Tab>
      </>
    )
  }
} satisfies Meta<typeof Tabs>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

const NAMES = ["Line-up", "Signed up", "Loot", "Record"] as const;

interface IPickTabProps {
  name: string;
  open: string;
  onOpen: (name: string) => void;
}

function PickTab({ name, open, onOpen }: IPickTabProps) {
  const pick = useCallback(() => {
    onOpen(name);
  }, [name, onOpen]);

  return (
    <Tab on={open === name} onClick={pick}>
      {name}
    </Tab>
  );
}

function LiveTabs() {
  const [open, setOpen] = useState<string>(NAMES[0]);
  const tabs = NAMES.map((name) => (
    <PickTab key={name} name={name} open={open} onOpen={setOpen} />
  ));

  return <Tabs aria-label='Raid'>{tabs}</Tabs>;
}

/** Tabs that are buttons (press them), with counts, as links to pages, and the `bar` look with no rule under it. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimen label='buttons: press one' wide>
        <LiveTabs />
      </Specimen>
      <Specimen label='with counts' wide>
        <Tabs aria-label='Players'>
          <Tab on>
            Members <TabCount>46</TabCount>
          </Tab>
          <Tab>
            Asked to join <TabCount>2</TabCount>
          </Tab>
        </Tabs>
      </Specimen>
      <Specimen label='links to pages' wide>
        <Tabs aria-label='Community'>
          <TabLink to='/c/late-shift' on>
            Calendar
          </TabLink>
          <TabLink to='/c/late-shift/players'>Players</TabLink>
          <TabLink to='/c/late-shift/crafting'>Crafting</TabLink>
        </Tabs>
      </Specimen>
      <Specimen label='bar, as a div' wide>
        <Tabs as='div' bar>
          <Tab on>This week</Tab>
          <Tab>Next week</Tab>
        </Tabs>
      </Specimen>
    </Specimens>
  )
};
