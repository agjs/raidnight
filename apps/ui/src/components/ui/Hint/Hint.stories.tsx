import type { Meta, StoryObj } from "@storybook/react-vite";

import { Hint } from "@/components/ui/Hint/Hint";

const meta = {
  title: "UI/Hint",
  component: Hint,
  args: {
    label: "Mana Spring Totem",
    children: "Lumen runs it. Mendra, Tamsin and Pike gain."
  },
  decorators: [
    (Story) => (
      <div className='relative w-[240px] pb-20'>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof Hint>;

export default meta;

type IStory = StoryObj<typeof meta>;

/** Point at the label, or tap it, and the note opens under its parent. */
export const Default: IStory = {};
