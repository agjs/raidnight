import { useCallback, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { classColour } from "@/lib/game/classes.colour";
import { usePressDemo } from "@/lib/stories/PressDemo.hooks";
import type { PressDemoKind } from "@/lib/stories/PressDemo.types";
import { PressNote } from "@/lib/stories/PressNote";
import {
  SAMPLE_ITEMS,
  SAMPLE_PLAYERS,
  SAMPLE_RAIDS
} from "@/lib/stories/Sample.constants";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";
import { Menu } from "@/components/ui/Menu/index";

import { Row, RowBox, RowLink, RowMeta, RowName, RowText } from "./Row";

const [BRAKK, MENDRA, VEXA] = SAMPLE_PLAYERS;
const [ONYXIA, BARROW, HYJAL] = SAMPLE_RAIDS;
const [SHARD, GRIMOIRE] = SAMPLE_ITEMS;

const meta = {
  title: "UI/Row",
  component: Row,
  args: {
    children: (
      <>
        <ClassIcon cls={BRAKK.cls} size={40} />
        <RowText>
          <RowName>{BRAKK.name}</RowName>
          <RowMeta>
            {BRAKK.spec} {BRAKK.cls}
          </RowMeta>
        </RowText>
        <Icon name='chevron' tone='dim' />
      </>
    )
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "list",
        "menu",
        "radio",
        "choice",
        "pick",
        "nav",
        "rail",
        "gear"
      ]
    }
  },
  decorators: [
    (Story) => (
      <div className='max-w-[420px]'>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof Row>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** Every variant, with the chosen (`on`) one beside the others where the variant has one. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimen label='list, and RowLink' wide>
        <div>
          <Row variant='list'>
            <ClassIcon cls={BRAKK.cls} size={40} />
            <RowText>
              <RowName size='lg'>{BRAKK.name}</RowName>
              <RowMeta>
                {BRAKK.spec} {BRAKK.cls}
              </RowMeta>
            </RowText>
            <Icon name='chevron' tone='dim' />
          </Row>
          <RowLink variant='list' to='/players/mendra'>
            <ClassIcon cls={MENDRA.cls} size={40} />
            <RowText>
              <RowName>{MENDRA.name}</RowName>
              <RowMeta>
                {MENDRA.spec} {MENDRA.cls}, a link
              </RowMeta>
            </RowText>
            <Icon name='chevron' tone='dim' />
          </RowLink>
        </div>
      </Specimen>
      <Specimen label='row box: not pressed, its own actions inside' wide>
        <div>
          <RowBox>
            <RowText>
              <RowName>{VEXA.name}</RowName>
              <RowMeta>Asked to join yesterday</RowMeta>
            </RowText>
            <Button variant='steel' size='small'>
              Let in
            </Button>
          </RowBox>
          <RowBox align='start'>
            <RowText>
              <RowName>{ONYXIA.name}</RowName>
              <RowMeta>
                align start: the button stays at the top of a tall row. Signups
                close an hour before the pull.
              </RowMeta>
            </RowText>
            <Button variant='quiet' size='small'>
              Edit
            </Button>
          </RowBox>
        </div>
      </Specimen>
      <Specimen label='menu, on, compact' wide>
        <Menu>
          <Row variant='menu'>
            <Icon name='edit' />
            <span>
              <b>Change the time</b>
              <small>Everyone signed up is told</small>
            </span>
            <Icon name='chevron' />
          </Row>
          <Row variant='menu' on>
            <Icon name='users' />
            <span>
              <b>Edit the line-up</b>
              <small>on</small>
            </span>
            <Icon name='chevron' />
          </Row>
          <Row variant='menu' compact>
            <Icon name='signout' />
            <span>
              <b>Sign out (compact)</b>
            </span>
          </Row>
        </Menu>
      </Specimen>
      <Specimen label='radio: on, off, disabled, multiple' wide>
        <div role='radiogroup' aria-label='Who holds the item'>
          <Row variant='radio' on colour={classColour(BRAKK.cls)}>
            <ClassIcon cls={BRAKK.cls} size={32} />
            <RowText>
              <b>{BRAKK.name}</b>
              <small>{BRAKK.cls} · regular</small>
            </RowText>
          </Row>
          <Row variant='radio' colour={classColour(MENDRA.cls)}>
            <ClassIcon cls={MENDRA.cls} size={32} />
            <RowText>
              <b>{MENDRA.name}</b>
              <small>{MENDRA.cls} · regular</small>
            </RowText>
          </Row>
          <Row variant='radio' disabled>
            <ClassIcon cls={VEXA.cls} size={32} />
            <RowText>
              <b>{VEXA.name}</b>
              <small>{VEXA.cls} · not in this raid</small>
            </RowText>
          </Row>
        </div>
        <Row variant='radio' multiple on>
          <RowText>
            <b>Alchemy</b>
            <small>multiple: a checkbox to a screen reader</small>
          </RowText>
        </Row>
      </Specimen>
      <Specimen label='choice' wide>
        <div>
          <Row variant='choice' role='radio' aria-checked>
            <Icon name='tick' tone='brass' />
            <RowText>
              <RowName>Regulars first</RowName>
              <RowMeta>Those who come most often play first</RowMeta>
            </RowText>
          </Row>
          <Row variant='choice' role='radio' aria-checked={false}>
            <Icon name='minus' tone='dim' />
            <RowText>
              <RowName>First to sign up</RowName>
              <RowMeta>In the order people signed up</RowMeta>
            </RowText>
          </Row>
        </div>
      </Specimen>
      <Specimen label='pick: on and off' wide>
        <div>
          <Row variant='pick' on aria-pressed>
            <ClassIcon cls={BRAKK.cls} size={36} />
            <span>
              <b>{BRAKK.name}</b>
              <small>12 recipes</small>
            </span>
          </Row>
          <Row variant='pick' aria-pressed={false}>
            <ClassIcon cls={MENDRA.cls} size={36} />
            <span>
              <b>{MENDRA.name}</b>
              <small>4 recipes</small>
            </span>
          </Row>
        </div>
      </Specimen>
      <Specimen label='nav: on and off' wide>
        <div className='flex flex-col items-stretch'>
          <Row variant='nav' on>
            <Icon name='loot' />
            <span>All loot</span>
            <i>42</i>
          </Row>
          <Row variant='nav'>
            <Icon name='star' />
            <span>Your picks</span>
            <i>3</i>
          </Row>
          <Row variant='nav'>
            <Icon name='ring' />
            <span>Trinkets and rings</span>
            <i>9</i>
          </Row>
        </div>
      </Specimen>
      <Specimen label='rail: on and off' wide>
        <div className='flex flex-col items-stretch'>
          <Row variant='rail' on>
            <span>
              <b>Chillhowl</b>
            </span>
            <span>1</span>
          </Row>
          <Row variant='rail'>
            <span>
              <b>{BARROW.name}</b>
            </span>
            <span>2</span>
          </Row>
          <Row variant='rail'>
            <span>
              <b>{HYJAL.name}</b>
            </span>
            <span>3</span>
          </Row>
        </div>
      </Specimen>
      <Specimen label='gear' wide>
        <div>
          <Row variant='gear'>
            <RowText>
              <RowName>{SHARD.name}</RowName>
              <RowMeta>{SHARD.slot}</RowMeta>
            </RowText>
          </Row>
          <Row variant='gear'>
            <RowText>
              <RowName>{GRIMOIRE.name}</RowName>
              <RowMeta>{GRIMOIRE.slot}</RowMeta>
            </RowText>
          </Row>
        </div>
      </Specimen>
    </Specimens>
  )
};

interface ICaseProps {
  kind: PressDemoKind;
}

function ListCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='list: the spinner takes the chevron’s place' wide>
      <Row variant='list' onClick={demo.onPress}>
        <ClassIcon cls={BRAKK.cls} size={40} />
        <RowText>
          <RowName>{BRAKK.name}</RowName>
          <RowMeta>Bring this character into {ONYXIA.name}</RowMeta>
        </RowText>
        <Icon name='chevron' tone='dim' />
      </Row>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function MenuCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='menu' wide>
      <Menu>
        <Row variant='menu' onClick={demo.onPress}>
          <Icon name='lock' />
          <span>
            <b>Close signups</b>
            <small>Nobody else can sign up</small>
          </span>
          <Icon name='chevron' />
        </Row>
      </Menu>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function RadioCase({ kind }: ICaseProps) {
  const [on, setOn] = useState(false);
  const toggle = useCallback(() => {
    setOn((was) => !was);
  }, []);
  const demo = usePressDemo(kind, toggle);

  return (
    <Specimen
      label='radio, multiple: it is chosen once the action is done'
      wide
    >
      <Row variant='radio' multiple on={on} onClick={demo.onPress}>
        <ClassIcon cls={MENDRA.cls} size={32} />
        <RowText>
          <b>{MENDRA.name}</b>
          <small>Holds {SHARD.name}</small>
        </RowText>
      </Row>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function PressBoard({ kind }: ICaseProps) {
  return (
    <Specimens stacked>
      <ListCase kind={kind} />
      <MenuCase kind={kind} />
      <RadioCase kind={kind} />
    </Specimens>
  );
}

/** Press a row: a mutation of two seconds. The spinner sits at its end, the row is dimmed and takes no second press. */
export const SlowAction: IStory = {
  name: "Pending: a slow mutation",
  render: () => <PressBoard kind='slow' />
};

/** The loading state, held: the story presses every control as it opens and the action never ends. */
export const Loading: IStory = {
  name: "Pending: loading, held",
  render: () => <PressBoard kind='stuck' />,
  play: async ({ canvas, userEvent }) => {
    for (const control of canvas.queryAllByRole("button")) {
      await userEvent.click(control);
    }
  }
};

/** Done at once: no spinner shows. */
export const InstantAction: IStory = {
  name: "Pending: done at once",
  render: () => <PressBoard kind='instant' />
};

/** The mutation fails after two seconds: the row comes back and can be pressed again. */
export const FailingAction: IStory = {
  name: "Pending: a mutation that fails",
  render: () => <PressBoard kind='fails' />
};

/** No mutation: the handler returns a promise, and the row follows that. */
export const PromiseAction: IStory = {
  name: "Pending: a promise, no mutation",
  render: () => <PressBoard kind='promise' />
};
