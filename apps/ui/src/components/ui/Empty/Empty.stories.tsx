import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Button } from "@/components/ui/Button/index";
import { Empty } from "@/components/ui/Empty/Empty";

const meta = {
  title: "UI/Empty",
  component: Empty,
  args: {
    icon: "raid",
    title: "No raids yet",
    children: "A raid shows here once a leader starts one."
  }
} satisfies Meta<typeof Empty>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** The title alone, with its line, and with the one thing to do about it. */
export const AllStates: IStory = {
  name: "All states",
  render: () => (
    <Specimens stacked>
      <Specimen label='title only' wide>
        <Empty icon='loot' title='Nothing has dropped yet' />
      </Specimen>
      <Specimen label='with a line' wide>
        <Empty icon='users' title='Nobody has signed up'>
          Signups for Onyxia’s Lair open on Monday.
        </Empty>
      </Specimen>
      <Specimen label='with an action' wide>
        <Empty
          icon='calendar'
          title='No raids this week'
          actions={<Button>Start a raid</Button>}
        >
          Pick a time and the community is told.
        </Empty>
      </Specimen>
      <Specimen label='with two actions' wide>
        <Empty
          icon='attendance'
          title='No attendance to show'
          actions={
            <>
              <Button>Start a raid</Button>
              <Button variant='steel'>Bring in past raids</Button>
            </>
          }
        >
          Attendance counts from the first raid that ends.
        </Empty>
      </Specimen>
    </Specimens>
  )
};
