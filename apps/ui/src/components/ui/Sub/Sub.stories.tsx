import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { SectionTitle } from "@/components/ui/SectionTitle/index";

import { Sub } from "./Sub";

const meta = {
  title: "UI/Sub",
  component: Sub,
  args: { children: "Two raids a week, nobody gets yelled at." },
  argTypes: {
    size: { control: "inline-radio", options: ["md", "title"] },
    place: { control: "inline-radio", options: ["flow", "under", "lead"] },
    tone: { control: "inline-radio", options: ["muted", "soft"] },
    as: { control: "inline-radio", options: ["p", "div", "span"] }
  }
} satisfies Meta<typeof Sub>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** Both sizes and tones, and the three places a line takes beside a heading. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimens>
        <Specimen label='size md, tone muted'>
          <Sub>
            <b>18 of 20</b> signed up for Onyxia’s Lair.
          </Sub>
        </Specimen>
        <Specimen label='size title'>
          <Sub size='title'>
            <b>18 of 20</b> signed up for Onyxia’s Lair.
          </Sub>
        </Specimen>
        <Specimen label='tone soft'>
          <Sub tone='soft'>
            <b>18 of 20</b> signed up for Onyxia’s Lair.
          </Sub>
        </Specimen>
      </Specimens>
      <Specimen label='place under: close under its heading' wide>
        <SectionTitle flush>The Late Shift</SectionTitle>
        <Sub place='under'>Raiders with jobs, kids and bedtimes.</Sub>
      </Specimen>
      <Specimen label='place lead: room under it, before the content' wide>
        <Sub place='lead'>Pick the nights you can usually make.</Sub>
        <Sub as='div' tone='soft'>
          The content starts here.
        </Sub>
      </Specimen>
      <Specimen label='as span, place flow' wide>
        <Sub as='span'>A line inside other text.</Sub>
      </Specimen>
    </Specimens>
  )
};
