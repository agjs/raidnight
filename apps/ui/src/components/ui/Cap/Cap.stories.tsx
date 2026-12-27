import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Sub } from "@/components/ui/Sub/index";

import { Cap } from "./Cap";

const meta = {
  title: "UI/Cap",
  component: Cap,
  args: { children: "Signed up" },
  argTypes: {
    gap: { control: "select", options: ["none", "xs", "sm", "md"] },
    lead: { control: "select", options: ["none", "sm", "section", "always"] },
    tone: { control: "inline-radio", options: ["brass", "soft"] },
    as: { control: "select", options: ["div", "h2", "h3", "span", "p"] }
  }
} satisfies Meta<typeof Cap>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** The two tones, then each `gap` (the room under the label) and each `lead` (the room above it). */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimens>
        <Specimen label='tone brass'>
          <Cap>Tanks</Cap>
        </Specimen>
        <Specimen label='tone soft'>
          <Cap tone='soft'>Sitting out</Cap>
        </Specimen>
        <Specimen label='as h3'>
          <Cap as='h3'>Healers</Cap>
        </Specimen>
      </Specimens>
      <Specimens>
        <Specimen label='gap none'>
          <Cap gap='none'>Melee</Cap>
          <Sub place='flow'>Vexa, Brakk</Sub>
        </Specimen>
        <Specimen label='gap xs'>
          <Cap gap='xs'>Melee</Cap>
          <Sub place='flow'>Vexa, Brakk</Sub>
        </Specimen>
        <Specimen label='gap sm'>
          <Cap gap='sm'>Melee</Cap>
          <Sub place='flow'>Vexa, Brakk</Sub>
        </Specimen>
        <Specimen label='gap md'>
          <Cap gap='md'>Melee</Cap>
          <Sub place='flow'>Vexa, Brakk</Sub>
        </Specimen>
      </Specimens>
      <Specimens>
        <Specimen label='lead none'>
          <Sub place='flow'>The line before</Sub>
          <Cap lead='none'>Ranged</Cap>
        </Specimen>
        <Specimen label='lead sm'>
          <Sub place='flow'>The line before</Sub>
          <Cap lead='sm'>Ranged</Cap>
        </Specimen>
        <Specimen label='lead section'>
          <Sub place='flow'>The line before</Sub>
          <Cap lead='section'>Ranged</Cap>
        </Specimen>
        <Specimen label='lead always'>
          <Cap lead='always'>Ranged</Cap>
        </Specimen>
      </Specimens>
    </Specimens>
  )
};
