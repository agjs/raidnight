import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { Icon, RoleIcon } from "@/components/ui/Icon/Icon";
import { ICON_PATHS } from "@/components/ui/Icon/Icon.constants";
import type { IconName } from "@/components/ui/Icon/Icon.types";

function isIconName(name: string): name is IconName {
  return name in ICON_PATHS;
}

const NAMES = Object.keys(ICON_PATHS).filter((name) => isIconName(name));
const SIZES = [12, 13, 14, 15, 16, 18, 20] as const;
const TONES = ["inherit", "brass", "dim", "muted"] as const;
const ROLES = ["tank", "healer", "melee", "ranged"] as const;

const meta = {
  title: "UI/Icon",
  component: Icon,
  args: { name: "raid" },
  argTypes: {
    name: { control: "select", options: NAMES },
    size: { control: "select", options: SIZES },
    tone: { control: "inline-radio", options: TONES },
    turn: { control: "inline-radio", options: ["none", "down", "back"] }
  }
} satisfies Meta<typeof Icon>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

function EveryIcon() {
  return NAMES.map((name) => (
    <span
      key={name}
      className='flex w-[92px] flex-col items-center gap-2 text-[11.5px] text-dim'
    >
      <span className='text-fg'>
        <Icon name={name} size={20} />
      </span>
      {name}
    </span>
  ));
}

/** Every icon the app draws, by name. */
export const AllIcons: IStory = {
  name: "All icons",
  render: () => (
    <div className='flex max-w-[920px] flex-wrap gap-x-2 gap-y-5'>
      <EveryIcon />
    </div>
  )
};

function EverySize() {
  return SIZES.map((size) => (
    <Specimen key={size} label={String(size)}>
      <Icon name='raid' size={size} />
    </Specimen>
  ));
}

function EveryTone() {
  return TONES.map((tone) => (
    <Specimen key={tone} label={`tone ${tone}`}>
      <Icon name='star' size={20} tone={tone} />
    </Specimen>
  ));
}

function EveryRole() {
  return ROLES.map((role) => (
    <Specimen key={role} label={`role ${role}`}>
      <RoleIcon role={role} />
    </Specimen>
  ));
}

/** Sizes, tones, turns, the filled and the bold look, and the four role icons. */
export const AllLooks: IStory = {
  name: "All looks",
  render: () => (
    <Specimens stacked>
      <Specimens>
        <EverySize />
      </Specimens>
      <Specimens>
        <EveryTone />
      </Specimens>
      <Specimens>
        <Specimen label='turn none'>
          <Icon name='chevron' size={20} />
        </Specimen>
        <Specimen label='turn down'>
          <Icon name='chevron' size={20} turn='down' />
        </Specimen>
        <Specimen label='turn back'>
          <Icon name='chevron' size={20} turn='back' />
        </Specimen>
        <Specimen label='filled'>
          <Icon name='star' size={20} tone='brass' filled />
        </Specimen>
        <Specimen label='bold'>
          <Icon name='tick' size={20} bold />
        </Specimen>
      </Specimens>
      <Specimens>
        <EveryRole />
      </Specimens>
    </Specimens>
  )
};
