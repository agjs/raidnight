import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Skeleton } from "./Skeleton";

const meta = {
  title: "UI/Skeleton",
  component: Skeleton,
  argTypes: {
    variant: { control: "inline-radio", options: ["page", "rows"] }
  }
} satisfies Meta<typeof Skeleton>;

export default meta;

type IStory = StoryObj<typeof meta>;

/**
 * The outline of a page that is still loading, and of a list under a heading that is already there. Pages never
 * place it themselves: `Loading` shows it wherever a page has nothing to show yet. With "reduce motion" on it stands
 * still.
 */
export const Default: IStory = {
  render: () => (
    <Specimens stacked>
      <Specimen label='page'>
        <div className='w-[min(900px,90vw)]'>
          <Skeleton variant='page' />
        </div>
      </Specimen>
      <Specimen label='rows'>
        <div className='w-[min(900px,90vw)]'>
          <Skeleton variant='rows' />
        </div>
      </Specimen>
    </Specimens>
  )
};

/** One outline. Change its kind with the control. */
export const One: IStory = {
  name: "One, with controls",
  args: { variant: "rows" }
};
