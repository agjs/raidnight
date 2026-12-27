import { useCallback, useState } from "react";
import type { ReactNode } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { Specimen, Specimens } from "@/lib/stories/Specimen";
import { now } from "@/lib/time/now";

import { Button } from "@/components/ui/Button/index";
import { DateTimeField } from "@/components/ui/DateTimeFields/DateTimeFields";
import type { IDateTimeFieldProps } from "@/components/ui/DateTimeFields/DateTimeFields.types";
import { Sub } from "@/components/ui/Sub/index";

/** Eight in the evening three days from now, so the story never shows a time in the past. */
function threeDaysOn(): number {
  const day = now();

  day.setDate(day.getDate() + 3);
  day.setHours(20, 0, 0, 0);

  return day.getTime();
}

type ILiveFieldProps = Pick<IDateTimeFieldProps, "variant" | "align"> & {
  /** Starts with nothing picked. */
  empty?: boolean;
  /** A footer with a button that closes the panel. */
  withFooter?: boolean;
};

function footerOf(close: () => void): ReactNode {
  return (
    <>
      <Sub as='span' size='title'>
        Everyone signed up is told.
      </Sub>
      <Button size='small' onClick={close}>
        Move the raid
      </Button>
    </>
  );
}

function LiveField({
  variant,
  align,
  empty = false,
  withFooter = false
}: ILiveFieldProps) {
  const [value, setValue] = useState<number | null>(() =>
    empty ? null : threeDaysOn()
  );
  const change = useCallback((ms: number | null) => {
    setValue(ms);
  }, []);

  return (
    <DateTimeField
      value={value}
      onChange={change}
      variant={variant}
      align={align}
      footer={withFooter ? footerOf : undefined}
    />
  );
}

function nothing(): void {
  return undefined;
}

const meta = {
  title: "UI/DateTimeFields",
  component: DateTimeField,
  args: { value: null, onChange: nothing },
  decorators: [
    (Story) => (
      <div className='min-h-[460px] max-w-[760px]'>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof DateTimeField>;

export default meta;

type IStory = StoryObj<typeof meta>;

/** The form field with a raid time picked. Press it: the calendar opens with the list of times beside it. */
export const Default: IStory = {
  render: () => <LiveField variant='field' />
};

/** Both looks, empty and picked, the panel hung from the end, and the footer for a change that needs a press. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimens>
        <Specimen label='field, picked'>
          <LiveField variant='field' />
        </Specimen>
        <Specimen label='field, empty'>
          <LiveField variant='field' empty />
        </Specimen>
      </Specimens>
      <Specimens>
        <Specimen label='button, picked'>
          <LiveField variant='button' />
        </Specimen>
        <Specimen label='button, empty'>
          <LiveField variant='button' empty />
        </Specimen>
        <Specimen label='button, with a footer'>
          <LiveField variant='button' withFooter />
        </Specimen>
      </Specimens>
      <Specimen
        label='button, align end: the panel hangs from the right edge'
        wide
      >
        <div className='flex justify-end'>
          <LiveField variant='button' align='end' />
        </div>
      </Specimen>
    </Specimens>
  )
};
