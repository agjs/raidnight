/*
 * For a player whose character Battle.net has not confirmed yet: one line under the top bar on every page, with what
 * verifying gives them and the button that does it. It goes away for good once they have.
 */
import {
  SHELL_COPY,
  SHELL_ICONS
} from "@/components/core/AppShell/AppShell.constants";
import { BattlenetMark } from "@/components/core/BattlenetMark/index";
import { useVerifyStart } from "@/components/core/VerifyLine/VerifyLine.hooks";
import { Button } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

// One thing verifying gives, with its brass tick. Left out on a narrow screen.
const GAIN = "inline-flex items-center gap-[7px] max-[801px]:hidden";

export function VerifyLine() {
  const verify = useVerifyStart();

  return (
    <aside
      className='-mt-7 mb-7 flex w-full max-w-[1280px] items-center justify-between gap-x-7 gap-y-3 border-b border-rule py-3 max-[801px]:-mt-4 max-[801px]:mb-4 max-[801px]:flex-wrap max-[801px]:pt-0 [&>button]:flex-none'
      aria-label={SHELL_COPY.verifyLabel}
    >
      <p className='m-0 flex flex-wrap items-center gap-x-[22px] gap-y-1.5 text-[14px] text-fg-soft'>
        <b className='font-bold text-fg max-[801px]:text-[13.5px]'>
          {SHELL_COPY.verifyHeading}
        </b>
        <span className={GAIN}>
          <Icon name={SHELL_ICONS.tick} size={14} tone='brass' />
          {SHELL_COPY.gear}
        </span>
        <span className={GAIN}>
          <Icon name={SHELL_ICONS.tick} size={14} tone='brass' />
          {SHELL_COPY.recipes}
        </span>
        <span className={GAIN}>
          <Icon name={SHELL_ICONS.tick} size={14} tone='brass' />
          {SHELL_COPY.loot}
        </span>
      </p>
      <Button
        variant='bnet'
        size='small'
        loading={verify.isOpening}
        onClick={verify.start}
      >
        <BattlenetMark />
        {verify.label}
      </Button>
    </aside>
  );
}

export default VerifyLine;
