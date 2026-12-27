import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Spinner } from "./Spinner";

const SIZES = [14, 15, 16, 17, 26] as const;

const meta = {
  title: "UI/Spinner",
  component: Spinner,
  argTypes: {
    size: { control: "inline-radio", options: SIZES }
  }
} satisfies Meta<typeof Spinner>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

function EverySize() {
  return SIZES.map((size) => (
    <Specimen key={size} label={`${String(size)} px`}>
      <Spinner size={size} />
    </Specimen>
  ));
}

/** Each size, one per icon size it stands in for, and the colour it takes from the text round it. */
export const AllSizes: IStory = {
  name: "All sizes",
  render: () => (
    <Specimens stacked>
      <Specimens>
        <EverySize />
      </Specimens>
      <Specimens>
        <Specimen label='in brass text'>
          <span className='text-brass'>
            <Spinner size={26} />
          </span>
        </Specimen>
        <Specimen label='in dim text'>
          <span className='text-dim'>
            <Spinner size={26} />
          </span>
        </Specimen>
      </Specimens>
    </Specimens>
  )
};
