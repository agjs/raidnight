import { useCallback, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { usePressDemo } from "@/lib/stories/PressDemo.hooks";
import type { PressDemoKind } from "@/lib/stories/PressDemo.types";
import { PressNote } from "@/lib/stories/PressNote";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import {
  SetHint,
  SetName,
  SetRow,
  SetText
} from "@/components/ui/SetRow/index";

import { Switch } from "./Switch";

const meta = {
  title: "UI/Switch",
  component: Switch,
  args: {
    role: "switch",
    "aria-label": "Remind me before a raid",
    "aria-checked": false,
    children: <i />
  }
} satisfies Meta<typeof Switch>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

/** Off, on, and each of them disabled. */
export const AllStates: IStory = {
  name: "All states",
  render: () => (
    <Specimens>
      <Specimen label='off'>
        <Switch role='switch' aria-checked={false} aria-label='Reminders'>
          <i />
        </Switch>
      </Specimen>
      <Specimen label='on'>
        <Switch on role='switch' aria-checked aria-label='Reminders'>
          <i />
        </Switch>
      </Specimen>
      <Specimen label='off, disabled'>
        <Switch
          disabled
          role='switch'
          aria-checked={false}
          aria-label='Reminders'
        >
          <i />
        </Switch>
      </Specimen>
      <Specimen label='on, disabled'>
        <Switch on disabled role='switch' aria-checked aria-label='Reminders'>
          <i />
        </Switch>
      </Specimen>
    </Specimens>
  )
};

interface ICaseProps {
  kind: PressDemoKind;
  /** How the switch starts. */
  start?: boolean;
  name: string;
  hint: string;
}

function SettingCase({ kind, start = false, name, hint }: ICaseProps) {
  const [on, setOn] = useState(start);
  const flip = useCallback(() => {
    setOn((was) => !was);
  }, []);
  const demo = usePressDemo(kind, flip);

  return (
    <div>
      <SetRow first>
        <SetText>
          <SetName>{name}</SetName>
          <SetHint>{hint}</SetHint>
        </SetText>
        <Switch
          on={on}
          role='switch'
          aria-checked={on}
          aria-label={name}
          onClick={demo.onPress}
        >
          <i />
        </Switch>
      </SetRow>
      <PressNote demo={demo} />
    </div>
  );
}

interface IBoardProps {
  kind: PressDemoKind;
}

function PressBoard({ kind }: IBoardProps) {
  return (
    <Specimens stacked narrow>
      <Specimen label='starts off' wide>
        <SettingCase
          kind={kind}
          name='Remind me before a raid'
          hint='A message on Discord an hour before the pull'
        />
      </Specimen>
      <Specimen label='starts on' wide>
        <SettingCase
          kind={kind}
          start
          name='Show my gear to the community'
          hint='Read from the game after you verify'
        />
      </Specimen>
    </Specimens>
  );
}

/** Press the switch: a mutation of two seconds. Its knob fades in and out, it is dimmed, and it flips once saved. */
export const SlowAction: IStory = {
  name: "Pending: a slow mutation",
  render: () => <PressBoard kind='slow' />
};

/** The loading state, held: the story presses every control as it opens and the action never ends. */
export const Loading: IStory = {
  name: "Pending: loading, held",
  render: () => <PressBoard kind='stuck' />,
  play: async ({ canvas, userEvent }) => {
    for (const control of canvas.queryAllByRole("switch")) {
      await userEvent.click(control);
    }
  }
};

/** Done at once: the switch flips and nothing fades. */
export const InstantAction: IStory = {
  name: "Pending: done at once",
  render: () => <PressBoard kind='instant' />
};

/** The mutation fails: the switch stays as it was and can be pressed again. */
export const FailingAction: IStory = {
  name: "Pending: a mutation that fails",
  render: () => <PressBoard kind='fails' />
};

/** No mutation: the handler returns a promise, and the switch follows that. */
export const PromiseAction: IStory = {
  name: "Pending: a promise, no mutation",
  render: () => <PressBoard kind='promise' />
};
