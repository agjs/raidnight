import type { Meta, StoryObj } from "@storybook/react-vite";

import { cn } from "@/lib/classnames/cn";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Spinner } from "./Spinner";

const SIZES = [15, 16, 26] as const;

const SURFACES = [
  { name: "on the page", className: "bg-page" },
  { name: "on a card", className: "bg-card" },
  { name: "on a panel", className: "bg-panel" }
] as const;

const meta = {
  title: "UI/Spinner",
  component: Spinner,
  argTypes: {
    size: { control: "inline-radio", options: [14, 15, 16, 17, 26] }
  }
} satisfies Meta<typeof Spinner>;

export default meta;

type IStory = StoryObj<typeof meta>;

function EverySize() {
  return SIZES.map((size) => <Spinner key={size} size={size} />);
}

function Surfaces() {
  return SURFACES.map((surface) => (
    <Specimen key={surface.name} label={surface.name}>
      <div
        className={cn(
          "flex items-center gap-5 rounded-[12px] border border-hairline px-5 py-4",
          surface.className
        )}
      >
        <EverySize />
        <span className='flex items-center gap-5 text-brass'>
          <EverySize />
        </span>
      </div>
    </Specimen>
  ));
}

/**
 * The spinner at 15, 16 and 26 px on the page, on a card and on a panel: first in the colour of the text round it,
 * which is what it takes when it stands alone, then in brass, which is what a waiting control makes it. A player who
 * asked for less motion sees the two rings standing still and the whole drawing fading slowly in and out.
 */
export const Default: IStory = {
  render: () => (
    <Specimens stacked>
      <Specimens>
        <Surfaces />
      </Specimens>
      <p className='m-0 text-[12.5px] text-dim'>
        With “reduce motion” on, the rings stand still and the drawing fades.
      </p>
    </Specimens>
  )
};

/** One spinner. Change its size with the control. */
export const One: IStory = {
  name: "One, with controls",
  args: { size: 26 }
};
