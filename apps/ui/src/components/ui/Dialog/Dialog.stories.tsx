import { useCallback, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { classColour } from "@/lib/game/classes.colour";
import { SAMPLE_ITEMS, SAMPLE_PLAYERS } from "@/lib/stories/Sample.constants";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Button } from "@/components/ui/Button/index";
import { Dialog, DrawerFoot, DrawerHead } from "@/components/ui/Dialog/Dialog";
import { Field, Input, Textarea } from "@/components/ui/Field/index";
import { Row, RowText } from "@/components/ui/Row/index";
import { Sub } from "@/components/ui/Sub/index";

const [SHARD] = SAMPLE_ITEMS;
const HOLDERS = SAMPLE_PLAYERS.slice(0, 4);

function nothing(): void {
  return undefined;
}

interface IDrawerProps {
  onClose: () => void;
}

function HolderRows() {
  return HOLDERS.map((player, index) => (
    <Row
      key={player.name}
      variant='radio'
      on={index === 0}
      colour={classColour(player.cls)}
    >
      <ClassIcon cls={player.cls} size={32} />
      <RowText>
        <b>{player.name}</b>
        <small>
          {player.spec} {player.cls}
        </small>
      </RowText>
    </Row>
  ));
}

function HoldDrawer({ onClose }: IDrawerProps) {
  return (
    <Dialog labelledBy='story-drawer-title' onClose={onClose}>
      <DrawerHead>
        <h2 id='story-drawer-title'>Who holds it?</h2>
      </DrawerHead>
      <Sub place='lead'>
        <b>{SHARD.name}</b> dropped. Pick who carries it until the raid ends.
      </Sub>
      <div role='radiogroup' aria-label='Who holds the item'>
        <HolderRows />
      </div>
      <DrawerFoot>
        <Button onClick={onClose}>Give it to Brakk</Button>
        <Button variant='quiet' onClick={onClose}>
          Not now
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

function LongDrawer({ onClose }: IDrawerProps) {
  return (
    <Dialog labelledBy='story-long-title' onClose={onClose}>
      <DrawerHead>
        <h2 id='story-long-title'>Raid rules</h2>
      </DrawerHead>
      <Sub place='lead'>
        A drawer taller than the window: its body scrolls and its foot stays in
        reach.
      </Sub>
      <Field>
        Name
        <Input defaultValue='Regulars first' />
      </Field>
      <Field>
        What players read before they sign up
        <Textarea
          rows={18}
          defaultValue='Be online ten minutes before the pull. Bring your own consumables. Loot goes to regulars first.'
        />
      </Field>
      <DrawerFoot>
        <Button onClick={onClose}>Save the rules</Button>
        <Button variant='quiet' onClick={onClose}>
          Cancel
        </Button>
      </DrawerFoot>
    </Dialog>
  );
}

function BareDrawer({ onClose }: IDrawerProps) {
  return (
    <Dialog labelledBy='story-bare-title' onClose={onClose}>
      <DrawerHead>
        <h2 id='story-bare-title'>Signups are closed</h2>
      </DrawerHead>
      <Sub place='flow'>
        A drawer with a head and no foot: the close button, Escape or a press on
        the backdrop shuts it.
      </Sub>
    </Dialog>
  );
}

type DrawerName = "hold" | "long" | "bare";

interface IOpenerProps {
  /** The drawer shown from the start. */
  start: DrawerName | null;
}

function Opener({ start }: IOpenerProps) {
  const [open, setOpen] = useState<DrawerName | null>(start);
  const close = useCallback(() => {
    setOpen(null);
  }, []);
  const openHold = useCallback(() => {
    setOpen("hold");
  }, []);
  const openLong = useCallback(() => {
    setOpen("long");
  }, []);
  const openBare = useCallback(() => {
    setOpen("bare");
  }, []);

  return (
    <div className='flex min-h-[560px] flex-wrap items-start gap-2.5 p-6'>
      <Button onClick={openHold}>Open a drawer with head and foot</Button>
      <Button variant='steel' onClick={openLong}>
        Open a long one
      </Button>
      <Button variant='steel' onClick={openBare}>
        Open one with no foot
      </Button>
      {open === "hold" ? <HoldDrawer onClose={close} /> : null}
      {open === "long" ? <LongDrawer onClose={close} /> : null}
      {open === "bare" ? <BareDrawer onClose={close} /> : null}
    </div>
  );
}

const meta = {
  title: "UI/Dialog",
  component: Dialog,
  args: { labelledBy: "story-drawer-title", onClose: nothing, children: null },
  parameters: { layout: "fullscreen" }
} satisfies Meta<typeof Dialog>;

export default meta;

type IStory = StoryObj<typeof meta>;

/**
 * Every dialog in the app is this drawer from the right (a sheet from the bottom on a phone). It is open here;
 * close it with its button, Escape or the backdrop, and open it again from the page behind.
 */
export const Default: IStory = {
  name: "With head and foot",
  render: () => <Opener start='hold' />
};

/** Taller than the window: the body scrolls, the foot sticks to the bottom. */
export const Long: IStory = {
  name: "Long, the foot sticks",
  render: () => <Opener start='long' />
};

/** A head and words, no foot. */
export const NoFoot: IStory = {
  name: "No foot",
  render: () => <Opener start='bare' />
};

/** Nothing open: press a button. Focus moves into the drawer and returns to the button when it closes. */
export const Closed: IStory = {
  name: "Opened by a button",
  render: () => <Opener start={null} />
};
