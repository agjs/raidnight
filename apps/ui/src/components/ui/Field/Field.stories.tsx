import type { Meta, StoryObj } from "@storybook/react-vite";

import { SAMPLE_COMMUNITY } from "@/lib/stories/Sample.constants";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Chip } from "@/components/ui/Seg/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import { Field, FieldGroup, FieldHint, Input, Label, Textarea } from "./Field";

const meta = {
  title: "UI/Field",
  component: Field,
  args: {
    children: (
      <>
        Community name
        <Input defaultValue={SAMPLE_COMMUNITY} />
      </>
    )
  }
} satisfies Meta<typeof Field>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** Every part: a text box, the number box, a text area, a hint, a group round a control that is not one input. */
export const AllParts: IStory = {
  name: "All parts",
  render: () => (
    <Specimens stacked narrow>
      <Specimen label='field with an input' wide>
        <Field>
          Character name
          <Input placeholder='Brakk' />
        </Field>
      </Specimen>
      <Specimen label='with a hint' wide>
        <Field>
          Invite link
          <Input defaultValue='raidnight.example/join/late-shift' readOnly />
          <FieldHint>Anyone with the link can ask to join.</FieldHint>
        </Field>
      </Specimen>
      <Specimen label='disabled' wide>
        <Field>
          Realm
          <Input defaultValue='Forever EU' disabled />
        </Field>
      </Specimen>
      <Specimen label='number' wide>
        <Field>
          Raid size
          <Input variant='number' defaultValue={20} min={5} max={40} />
        </Field>
      </Specimen>
      <Specimen label='text area' wide>
        <Field>
          About the community
          <Textarea
            rows={3}
            defaultValue='Raiders with jobs, kids and bedtimes. Two raids a week.'
          />
        </Field>
      </Specimen>
      <Specimen label='field group' wide>
        <FieldGroup>
          Raid nights
          <Cluster gap='sm'>
            <Chip on>Wed</Chip>
            <Chip>Thu</Chip>
            <Chip on>Sun</Chip>
          </Cluster>
          <FieldHint>The nights a raid is usually held.</FieldHint>
        </FieldGroup>
      </Specimen>
      <Specimen label='plain label and input' wide>
        <Label htmlFor='story-note'>A note for the leader</Label>
        <Input id='story-note' placeholder='Late by ten minutes' />
      </Specimen>
    </Specimens>
  )
};
