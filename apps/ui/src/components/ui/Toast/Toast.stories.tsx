import { useCallback } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { SAMPLE_RAIDS } from "@/lib/stories/Sample.constants";

import { Button } from "@/components/ui/Button/index";
import { Toast } from "@/components/ui/Toast/Toast";
import { useToast } from "@/components/ui/Toast/Toast.hooks";
import { Cluster } from "@/components/ui/Toolbar/index";

const [ONYXIA] = SAMPLE_RAIDS;

function nothing(): void {
  return undefined;
}

function ToastButtons() {
  const toast = useToast();
  const say = useCallback(() => {
    toast(`You are signed up for ${ONYXIA.name}.`);
  }, [toast]);
  const sayWithUndo = useCallback(() => {
    toast("Brakk was moved to the bench.", { label: "Undo", run: nothing });
  }, [toast]);
  const sayLong = useCallback(() => {
    toast(
      "Battle.net confirmed 3 of your characters. 1 was not found on this realm, so it stays as you typed it."
    );
  }, [toast]);

  return (
    <Cluster>
      <Button onClick={say}>Show a message</Button>
      <Button variant='steel' onClick={sayWithUndo}>
        Show one with Undo
      </Button>
      <Button variant='quiet' onClick={sayLong}>
        Show a long one
      </Button>
    </Cluster>
  );
}

const meta = {
  title: "UI/Toast",
  component: Toast,
  args: { children: <ToastButtons /> },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className='min-h-[320px] p-6'>
        <Story />
      </div>
    )
  ]
} satisfies Meta<typeof Toast>;

export default meta;

type IStory = StoryObj<typeof meta>;

/**
 * Press a button: the message shows at the bottom for about three seconds, or seven with an action. A new message
 * replaces the one on screen.
 */
export const Default: IStory = {};
