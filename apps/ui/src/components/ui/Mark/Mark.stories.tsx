import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Mark } from "@/components/ui/Mark/Mark";

const meta = {
  title: "UI/Mark",
  component: Mark,
  args: { tone: "g", children: "You are in" },
  argTypes: {
    tone: { control: "inline-radio", options: ["g", "r", "n", ""] }
  }
} satisfies Meta<typeof Mark>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** The three dots and the plain mark. */
export const AllTones: IStory = {
  name: "All tones",
  render: () => (
    <Specimens>
      <Specimen label='g'>
        <Mark tone='g'>You are in</Mark>
      </Specimen>
      <Specimen label='r'>
        <Mark tone='r'>Missed the raid</Mark>
      </Specimen>
      <Specimen label='n'>
        <Mark tone='n'>Not counted</Mark>
      </Specimen>
      <Specimen label='plain'>
        <Mark>On the bench</Mark>
      </Specimen>
    </Specimens>
  )
};
