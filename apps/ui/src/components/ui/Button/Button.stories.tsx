import type { Meta, StoryObj } from "@storybook/react-vite";

import { cn } from "@/lib/classnames/cn";
import { usePressDemo } from "@/lib/stories/PressDemo.hooks";
import type { PressDemoKind } from "@/lib/stories/PressDemo.types";
import { PressNote } from "@/lib/stories/PressNote";
import { SAMPLE_ITEMS, SAMPLE_RAIDS } from "@/lib/stories/Sample.constants";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Icon } from "@/components/ui/Icon/index";

import { Button, LinkButton, NavButton } from "./Button";

const BOX_VARIANTS = ["primary", "steel", "quiet", "danger", "bnet"] as const;

const [ONYXIA] = SAMPLE_RAIDS;
const [SHARD] = SAMPLE_ITEMS;

const meta = {
  title: "UI/Button",
  component: Button,
  args: { children: "Sign up" },
  argTypes: {
    variant: {
      control: "select",
      options: [...BOX_VARIANTS, "ghost", "subtle", "tip", "link"]
    },
    size: {
      control: "select",
      options: ["md", "small", "step", "icon", "hero", "text"]
    }
  }
} satisfies Meta<typeof Button>;

export default meta;

type IStory = StoryObj<typeof meta>;

/** The main action of a page. Change its look with the controls. */
export const Default: IStory = {};

function VariantRows() {
  return BOX_VARIANTS.map((variant) => (
    <Specimens key={variant}>
      <Specimen label={variant}>
        <Button variant={variant}>Sign up</Button>
      </Specimen>
      <Specimen label='with an icon'>
        <Button variant={variant}>
          <Icon name='calendar' />
          Pick a time
        </Button>
      </Specimen>
      <Specimen label='small'>
        <Button variant={variant} size='small'>
          <Icon name='copy' />
          Copy invite
        </Button>
      </Specimen>
      <Specimen label='disabled'>
        <Button variant={variant} disabled>
          <Icon name='lock' />
          Signups closed
        </Button>
      </Specimen>
    </Specimens>
  ));
}

/** Every look a button has, side by side: the five boxed variants in each size and state, then the rest. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <VariantRows />
      <Specimens>
        <Specimen label='ghost, icon'>
          <Button variant='ghost' size='icon' aria-label='Edit the note'>
            <Icon name='edit' />
          </Button>
        </Specimen>
        <Specimen label='ghost, on'>
          <Button variant='ghost' size='icon' on aria-label='Bold'>
            <Icon name='bold' />
          </Button>
        </Specimen>
        <Specimen label='ghost, disabled'>
          <Button variant='ghost' size='icon' disabled aria-label='Undo'>
            <Icon name='undo' />
          </Button>
        </Specimen>
        <Specimen label='step'>
          <Button variant='steel' size='step' aria-label='One fewer healer'>
            −
          </Button>
        </Specimen>
        <Specimen label='step'>
          <Button variant='steel' size='step' aria-label='One more healer'>
            +
          </Button>
        </Specimen>
        <Specimen label='nav, md'>
          <NavButton aria-label='The week before'>‹</NavButton>
        </Specimen>
        <Specimen label='nav, small'>
          <NavButton size='small' aria-label='The next week'>
            ›
          </NavButton>
        </Specimen>
      </Specimens>
      <Specimens>
        <Specimen label='link'>
          <Button variant='link'>See who signed up</Button>
        </Specimen>
        <Specimen label='subtle'>
          <Button variant='subtle'>
            <Icon name='edit' />
            Type it in yourself
          </Button>
        </Specimen>
        <Specimen label='tip'>
          <Button variant='tip' colour={SHARD.colour}>
            {SHARD.name}
          </Button>
        </Specimen>
        <Specimen label='link button, to a page'>
          <LinkButton variant='steel' to='/raids/onyxias-lair'>
            <Icon name='raid' />
            {ONYXIA.name}
          </LinkButton>
        </Specimen>
      </Specimens>
      <Specimen label='wide' wide>
        <Button wide>Sign up for {ONYXIA.name}</Button>
      </Specimen>
      <Specimen label='hero' wide>
        <Button size='hero'>
          <Icon name='raid' size={20} />
          <span>Start a raid for {ONYXIA.when}</span>
          <Icon name='open' />
        </Button>
      </Specimen>
    </Specimens>
  )
};

interface ICaseProps {
  kind: PressDemoKind;
}

function IconCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='primary, with an icon'>
      <Button onClick={demo.onPress}>
        <Icon name='tick' />
        Sign up
      </Button>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function LabelCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='steel, words only'>
      <Button variant='steel' onClick={demo.onPress}>
        Save the line-up
      </Button>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function SmallCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='danger, small'>
      <Button variant='danger' size='small' onClick={demo.onPress}>
        <Icon name='out' />
        Leave the raid
      </Button>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function GhostCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='ghost, icon only'>
      <Button
        variant='ghost'
        size='icon'
        aria-label='Copy the invite'
        onClick={demo.onPress}
      >
        <Icon name='copy' />
      </Button>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function SubtleCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='subtle'>
      <Button variant='subtle' onClick={demo.onPress}>
        <Icon name='undo' />
        Put me back on the bench
      </Button>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function LinkCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='link button'>
      <LinkButton
        variant='steel'
        to='/raids/onyxias-lair'
        onClick={demo.onPress}
      >
        <Icon name='raid' />
        Open {ONYXIA.name}
      </LinkButton>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function HeroCase({ kind }: ICaseProps) {
  const demo = usePressDemo(kind);

  return (
    <Specimen label='hero' wide>
      <Button size='hero' onClick={demo.onPress}>
        <Icon name='raid' size={20} />
        <span>Start a raid for {ONYXIA.when}</span>
        <Icon name='open' />
      </Button>
      <PressNote demo={demo} />
    </Specimen>
  );
}

function PressBoard({ kind }: ICaseProps) {
  return (
    <Specimens stacked>
      <Specimens>
        <IconCase kind={kind} />
        <LabelCase kind={kind} />
        <SmallCase kind={kind} />
        <GhostCase kind={kind} />
        <SubtleCase kind={kind} />
        <LinkCase kind={kind} />
      </Specimens>
      <HeroCase kind={kind} />
    </Specimens>
  );
}

/**
 * Press one: its handler starts a real TanStack mutation that takes two seconds. The brass spinner takes the icon's
 * place (or sits over the words), the button takes the disabled look, keeps its width and ignores a second press.
 */
export const SlowAction: IStory = {
  name: "Try it: press (takes 2 s)",
  render: () => <PressBoard kind='slow' />
};

/** The loading state, held: the story presses every control as it opens and the action never ends. */
export const Loading: IStory = {
  name: "Loading",
  render: () => <PressBoard kind='stuck' />,
  play: async ({ canvas, userEvent }) => {
    for (const control of [
      ...canvas.queryAllByRole("button"),
      ...canvas.queryAllByRole("link")
    ]) {
      await userEvent.click(control);
    }
  }
};

const SURFACES = [
  { name: "on the page", className: "bg-page" },
  { name: "on a card", className: "bg-card" },
  { name: "on a panel", className: "bg-panel" }
] as const;

function SurfaceButtons() {
  const demo = usePressDemo("stuck");

  return (
    <>
      <Button onClick={demo.onPress}>
        <Icon name='tick' />
        Sign up
      </Button>
      <Button variant='steel' onClick={demo.onPress}>
        <Icon name='calendar' />
        Pick a time
      </Button>
      <Button variant='bnet' onClick={demo.onPress}>
        <Icon name='open' />
        Verify
      </Button>
      <Button variant='quiet' onClick={demo.onPress}>
        Save the line-up
      </Button>
    </>
  );
}

function SurfaceRows() {
  return SURFACES.map((surface) => (
    <Specimen key={surface.name} label={surface.name} wide>
      <div
        className={cn(
          "flex flex-wrap items-center gap-3 rounded-[12px] border border-hairline px-5 py-4",
          surface.className
        )}
      >
        <SurfaceButtons />
      </div>
    </Specimen>
  ));
}

/**
 * The loading state on each ground a button stands on. The button is not faded as a whole, so its look does not
 * depend on what is behind it: the words fade, the box fades, and the brass spinner stays at full strength.
 */
export const LoadingOnSurfaces: IStory = {
  name: "Loading, on the page, a card and a panel",
  render: () => (
    <Specimens stacked>
      <SurfaceRows />
    </Specimens>
  ),
  play: async ({ canvas, userEvent }) => {
    for (const control of canvas.queryAllByRole("button")) {
      await userEvent.click(control);
    }
  }
};

/** The mutation is done at once: no spinner shows and nothing flickers. */
export const InstantAction: IStory = {
  name: "Try it: done at once, no spinner",
  render: () => <PressBoard kind='instant' />
};

/** The mutation fails after two seconds: the button comes back and can be pressed again. */
export const FailingAction: IStory = {
  name: "Try it: the action fails",
  render: () => <PressBoard kind='fails' />
};

/** No mutation: the handler returns a promise, and the button follows that. */
export const PromiseAction: IStory = {
  name: "Try it: a plain promise",
  render: () => <PressBoard kind='promise' />
};
