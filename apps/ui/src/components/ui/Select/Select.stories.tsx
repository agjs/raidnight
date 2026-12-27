import { useCallback, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { SelectMenu, SelectOption, SelectTrigger } from "./Select";

const HOURS = ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00"];

interface IHourOptionProps {
  hour: string;
  chosen: string;
  onChosen: (hour: string) => void;
}

function HourOption({ hour, chosen, onChosen }: IHourOptionProps) {
  const pick = useCallback(() => {
    onChosen(hour);
  }, [hour, onChosen]);

  return (
    <SelectOption on={hour === chosen} onClick={pick}>
      {hour}
      {hour === "20:00" ? <em>usual</em> : null}
    </SelectOption>
  );
}

interface IHourSelectProps {
  /** Shown open from the start. */
  startOpen?: boolean;
  /** The list hangs from the trigger's right edge. */
  end?: boolean;
}

function HourSelect({ startOpen = false, end = false }: IHourSelectProps) {
  const [open, setOpen] = useState(startOpen);
  const [chosen, setChosen] = useState("20:00");
  const toggle = useCallback(() => {
    setOpen((was) => !was);
  }, []);
  const choose = useCallback((hour: string) => {
    setChosen(hour);
    setOpen(false);
  }, []);
  const options = HOURS.map((hour) => (
    <HourOption key={hour} hour={hour} chosen={chosen} onChosen={choose} />
  ));

  return (
    <span className='relative inline-block'>
      <SelectTrigger open={open} aria-label='Raid starts at' onClick={toggle}>
        {chosen}
      </SelectTrigger>
      {open ? (
        <SelectMenu end={end} aria-label='Raid starts at'>
          {options}
        </SelectMenu>
      ) : null}
    </span>
  );
}

const meta = {
  title: "UI/Select",
  component: SelectTrigger,
  args: { children: "20:00", "aria-label": "Raid starts at" },
  decorators: [
    (Story) => (
      <div className='min-h-[340px]'>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof SelectTrigger>;

export default meta;

type IStory = StoryObj<typeof meta>;

/** The trigger alone, closed. */
export const Default: IStory = {};

/** The app's own pick-one-from-a-list: press the trigger, pick an hour. */
export const Working: IStory = {
  name: "Open it and pick",
  render: () => <HourSelect />
};

/** The trigger closed and open, the list hanging from the left edge and from the right (`end`). */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens>
      <Specimen label='closed'>
        <SelectTrigger aria-label='Raid starts at'>20:00</SelectTrigger>
      </Specimen>
      <Specimen label='open, list from the left'>
        <HourSelect startOpen />
      </Specimen>
      <Specimen label='disabled'>
        <SelectTrigger aria-label='Raid starts at' disabled>
          20:00
        </SelectTrigger>
      </Specimen>
      <Specimen label='open, end: list from the right'>
        <div className='flex w-[260px] justify-end'>
          <HourSelect startOpen end />
        </div>
      </Specimen>
    </Specimens>
  )
};
