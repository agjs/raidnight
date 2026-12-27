import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Button } from "@/components/ui/Button/index";
import { Input } from "@/components/ui/Field/index";
import { Switch } from "@/components/ui/Switch/index";

import { SetHint, SetName, SetRow, SetRowLabel, SetText } from "./SetRow";

const meta = {
  title: "UI/SetRow",
  component: SetRow,
  args: {
    first: true,
    children: (
      <>
        <SetText>
          <SetName>Remind me before a raid</SetName>
          <SetHint>A message on Discord an hour before the pull</SetHint>
        </SetText>
        <Switch on role='switch' aria-checked aria-label='Remind me'>
          <i />
        </Switch>
      </>
    )
  },
  decorators: [
    (Story) => (
      <div className='max-w-[520px]'>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof SetRow>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** A list of settings: the `first` row has no rule above it; a row can be a label round one input. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimen label='first, then the rows after it' wide>
        <div>
          <SetRow first>
            <SetText>
              <SetName>Remind me before a raid</SetName>
              <SetHint>A message on Discord an hour before the pull</SetHint>
            </SetText>
            <Switch on role='switch' aria-checked aria-label='Remind me'>
              <i />
            </Switch>
          </SetRow>
          <SetRow>
            <SetText>
              <SetName>Name only, with a button</SetName>
            </SetText>
            <Button variant='steel' size='small'>
              Change
            </Button>
          </SetRow>
          <SetRowLabel>
            <SetText>
              <SetName>Raid size</SetName>
              <SetHint>A label: a press on the words reaches the box</SetHint>
            </SetText>
            <Input variant='number' defaultValue={20} />
          </SetRowLabel>
          <SetRowLabel first>
            <SetText>
              <SetName>A first label row</SetName>
            </SetText>
            <Input variant='number' defaultValue={10} />
          </SetRowLabel>
        </div>
      </Specimen>
    </Specimens>
  )
};
