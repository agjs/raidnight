import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Sub } from "@/components/ui/Sub/index";

import { SectionCount, SectionTitle } from "./SectionTitle";

const meta = {
  title: "UI/SectionTitle",
  component: SectionTitle,
  args: { children: "Signed up" },
  argTypes: {
    as: { control: "inline-radio", options: ["h2", "h3", "div"] }
  }
} satisfies Meta<typeof SectionTitle>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** With its count, `flush` (no room under it) and on another element. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimen label='with a count' wide>
        <SectionTitle>
          Signed up <SectionCount>18</SectionCount>
        </SectionTitle>
        <Sub place='flow'>The line after a title that keeps its room.</Sub>
      </Specimen>
      <Specimen label='flush' wide>
        <SectionTitle flush>
          On the bench <SectionCount>3</SectionCount>
        </SectionTitle>
        <Sub place='flow'>The line after a flush title.</Sub>
      </Specimen>
      <Specimen label='as h3' wide>
        <SectionTitle as='h3'>Loot from Onyxia’s Lair</SectionTitle>
      </Specimen>
    </Specimens>
  )
};
