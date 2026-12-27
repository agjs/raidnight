import type { Meta, StoryObj } from "@storybook/react-vite";

import { SAMPLE_COMMUNITY, SAMPLE_RAIDS } from "@/lib/stories/Sample.constants";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Cap } from "@/components/ui/Cap/index";
import { Sub } from "@/components/ui/Sub/index";

import { Card } from "./Card";

const [ONYXIA, BARROW] = SAMPLE_RAIDS;

const meta = {
  title: "UI/Card",
  component: Card,
  argTypes: {
    gap: { control: "inline-radio", options: ["none", "md", "lg"] },
    as: { control: "inline-radio", options: ["section", "div", "aside"] }
  },
  args: {
    children: (
      <>
        <Cap gap='md'>Next raid</Cap>
        <Sub place='flow' tone='soft'>
          <b>{ONYXIA.name}</b>, {ONYXIA.when}. {ONYXIA.signed} of {ONYXIA.size}{" "}
          signed up.
        </Sub>
      </>
    )
  }
} satisfies Meta<typeof Card>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** `gap` is the room under a card, for cards that follow each other. */
export const Gaps: IStory = {
  render: () => (
    <Specimens stacked narrow>
      <Specimen label='gap none, then gap md, then gap lg' wide>
        <div>
          <Card gap='none'>
            <Cap gap='md'>{SAMPLE_COMMUNITY}</Cap>
            <Sub place='flow'>Two raids a week, nobody gets yelled at.</Sub>
          </Card>
          <Card gap='md'>
            <Cap gap='md'>{ONYXIA.name}</Cap>
            <Sub place='flow'>{ONYXIA.when}</Sub>
          </Card>
          <Card gap='lg'>
            <Cap gap='md'>{BARROW.name}</Cap>
            <Sub place='flow'>{BARROW.when}</Sub>
          </Card>
          <Card as='aside'>
            <Cap gap='md'>As an aside</Cap>
            <Sub place='flow'>The same panel on another element.</Sub>
          </Card>
        </div>
      </Specimen>
    </Specimens>
  )
};
