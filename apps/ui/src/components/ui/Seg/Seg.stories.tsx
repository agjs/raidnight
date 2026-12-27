import { useCallback, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import type { RaidRole } from "@/lib/game/Game.types";
import { usePressDemo } from "@/lib/stories/PressDemo.hooks";
import type { PressDemoKind } from "@/lib/stories/PressDemo.types";
import { PressNote } from "@/lib/stories/PressNote";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Icon, RoleIcon } from "@/components/ui/Icon/index";
import { Cluster } from "@/components/ui/Toolbar/index";

import { Chip, Seg, SegButton } from "./Seg";

const TANK: RaidRole = "tank";
const HEALER: RaidRole = "healer";
const MELEE: RaidRole = "melee";
const RANGED: RaidRole = "ranged";

const meta = {
  title: "UI/Seg",
  component: Seg,
  args: {
    "aria-label": "Your answer",
    children: (
      <>
        <SegButton on>Going</SegButton>
        <SegButton>Maybe</SegButton>
        <SegButton>Not going</SegButton>
      </>
    )
  }
} satisfies Meta<typeof Seg>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** The switch in both sizes, with icons, with a disabled option, and the chips. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimens>
        <Specimen label='md'>
          <Seg aria-label='Your answer'>
            <SegButton on>Going</SegButton>
            <SegButton>Maybe</SegButton>
            <SegButton>Not going</SegButton>
          </Seg>
        </Specimen>
        <Specimen label='small'>
          <Seg aria-label='View'>
            <SegButton size='small' on>
              Week
            </SegButton>
            <SegButton size='small'>Month</SegButton>
          </Seg>
        </Specimen>
      </Specimens>
      <Specimens>
        <Specimen label='with icons'>
          <Seg aria-label='Role'>
            <SegButton>
              <RoleIcon role={TANK} />
              Tank
            </SegButton>
            <SegButton on>
              <RoleIcon role={HEALER} />
              Healer
            </SegButton>
            <SegButton>
              <RoleIcon role={MELEE} />
              Melee
            </SegButton>
          </Seg>
        </Specimen>
        <Specimen label='a disabled option'>
          <Seg aria-label='Loot'>
            <SegButton on>
              <Icon name='loot' />
              Reserve
            </SegButton>
            <SegButton disabled>
              <Icon name='lock' />
              Council
            </SegButton>
          </Seg>
        </Specimen>
      </Specimens>
      <Specimen label='chips: on, off, disabled'>
        <Cluster gap='sm'>
          <Chip on>Wed</Chip>
          <Chip>Thu</Chip>
          <Chip on>Sun</Chip>
          <Chip disabled>Mon</Chip>
        </Cluster>
      </Specimen>
    </Specimens>
  )
};

const ROLE_LABEL: Record<RaidRole, string> = {
  tank: "Tank",
  healer: "Healer",
  melee: "Melee",
  ranged: "Ranged"
};

interface IRoleOptionProps {
  kind: PressDemoKind;
  plays: RaidRole;
  chosen: RaidRole;
  size?: "md" | "small";
  /** Words only: the spinner then sits over the middle of the label. */
  bare?: boolean;
  onChosen: (role: RaidRole) => void;
}

function RoleOption({
  kind,
  plays,
  chosen,
  size,
  bare = false,
  onChosen
}: IRoleOptionProps) {
  const choose = useCallback(() => {
    onChosen(plays);
  }, [onChosen, plays]);
  const demo = usePressDemo(kind, choose);

  return (
    <SegButton
      on={chosen === plays}
      size={size}
      title={demo.note}
      onClick={demo.onPress}
    >
      {bare ? null : <RoleIcon role={plays} />}
      {ROLE_LABEL[plays]}
    </SegButton>
  );
}

interface ICaseProps {
  kind: PressDemoKind;
}

function IconSwitch({ kind }: ICaseProps) {
  const [chosen, setChosen] = useState<RaidRole>("tank");

  return (
    <Specimen label='with icons: the spinner takes the icon’s place'>
      <Seg aria-label='Role'>
        <RoleOption
          kind={kind}
          plays={TANK}
          chosen={chosen}
          onChosen={setChosen}
        />
        <RoleOption
          kind={kind}
          plays={HEALER}
          chosen={chosen}
          onChosen={setChosen}
        />
        <RoleOption
          kind={kind}
          plays={MELEE}
          chosen={chosen}
          onChosen={setChosen}
        />
      </Seg>
      <p className='m-0 mt-2 text-[12.5px] text-dim' role='status'>
        Saved role: {ROLE_LABEL[chosen]}
      </p>
    </Specimen>
  );
}

function WordSwitch({ kind }: ICaseProps) {
  const [chosen, setChosen] = useState<RaidRole>("tank");

  return (
    <Specimen label='small, words only: the spinner sits over the words'>
      <Seg aria-label='Role'>
        <RoleOption
          kind={kind}
          plays={TANK}
          chosen={chosen}
          size='small'
          bare
          onChosen={setChosen}
        />
        <RoleOption
          kind={kind}
          plays={RANGED}
          chosen={chosen}
          size='small'
          bare
          onChosen={setChosen}
        />
      </Seg>
      <p className='m-0 mt-2 text-[12.5px] text-dim' role='status'>
        Saved role: {ROLE_LABEL[chosen]}
      </p>
    </Specimen>
  );
}

function SingleCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='one option, with the count of presses'>
      <Seg aria-label='Answer'>
        <SegButton onClick={demo.onPress}>
          <Icon name='tick' />
          Going
        </SegButton>
      </Seg>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function PressBoard({ kind }: ICaseProps) {
  return (
    <Specimens stacked>
      <IconSwitch kind={kind} />
      <WordSwitch kind={kind} />
      <SingleCase kind={kind} />
    </Specimens>
  );
}

/** Press an option: a mutation of two seconds. The option keeps its width, is dimmed, and is chosen once it is saved. */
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

/** Done at once: the choice moves and no spinner shows. */
export const InstantAction: IStory = {
  name: "Pending: done at once",
  render: () => <PressBoard kind='instant' />
};

/** The mutation fails: the choice stays where it was and the option can be pressed again. */
export const FailingAction: IStory = {
  name: "Pending: a mutation that fails",
  render: () => <PressBoard kind='fails' />
};

/** No mutation: the handler returns a promise, and the option follows that. */
export const PromiseAction: IStory = {
  name: "Pending: a promise, no mutation",
  render: () => <PressBoard kind='promise' />
};
