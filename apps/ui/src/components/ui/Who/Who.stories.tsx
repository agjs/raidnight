import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  SAMPLE_COMMUNITY,
  SAMPLE_PLAYERS
} from "@/lib/stories/Sample.constants";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Crest } from "@/components/core/Crest/index";
import { Button } from "@/components/ui/Button/index";

import { Who, WhoLine, WhoName } from "./Who";

const [BRAKK, MENDRA] = SAMPLE_PLAYERS;

const meta = {
  title: "UI/Who",
  component: Who,
  args: {
    picture: <ClassIcon cls={BRAKK.cls} size={40} />,
    children: (
      <>
        <WhoName>{BRAKK.name}</WhoName>
        <WhoLine>
          {BRAKK.spec} {BRAKK.cls}
        </WhoLine>
      </>
    )
  }
} satisfies Meta<typeof Who>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** A person, a community with its crest, the smaller one for a table cell, and one that takes the room left. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked narrow>
      <Specimen label='a person'>
        <Who picture={<ClassIcon cls={MENDRA.cls} size={40} />}>
          <WhoName>{MENDRA.name}</WhoName>
          <WhoLine>
            {MENDRA.spec} {MENDRA.cls}
          </WhoLine>
        </Who>
      </Specimen>
      <Specimen label='a community'>
        <Who picture={<Crest crest='owl' size={44} />}>
          <WhoName>{SAMPLE_COMMUNITY}</WhoName>
          <WhoLine>46 members</WhoLine>
        </Who>
      </Specimen>
      <Specimen label='name only'>
        <Who picture={<ClassIcon cls={BRAKK.cls} size={32} />}>
          <WhoName>{BRAKK.name}</WhoName>
        </Who>
      </Specimen>
      <Specimen label='inTable'>
        <Who inTable picture={<ClassIcon cls={BRAKK.cls} size={28} />}>
          <WhoName>{BRAKK.name}</WhoName>
        </Who>
      </Specimen>
      <Specimen label='grow: it takes the room beside a button' wide>
        <div className='flex items-center gap-3'>
          <Who grow picture={<ClassIcon cls={MENDRA.cls} size={40} />}>
            <WhoName>{MENDRA.name}</WhoName>
            <WhoLine>Asked to join yesterday</WhoLine>
          </Who>
          <Button variant='steel' size='small'>
            Let in
          </Button>
        </div>
      </Specimen>
    </Specimens>
  )
};
