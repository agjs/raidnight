/**
 * One message from the bot as it looks in a Discord DM: our sigil, the name with its app tag, the words, and the
 * buttons under them. A picture, not a control: it shows a player what will arrive, so the first real message is
 * already familiar. It sits on the page with no card round it, as a message does in Discord.
 */
import { cn } from "@/lib/classnames/cn";

import {
  COPY,
  DM,
  DM_BODY,
  DM_BTN,
  DM_BTNS,
  DM_BTN_FADED,
  DM_IMG,
  DM_TEXT,
  DM_WHO,
  DM_WHO_APP,
  DM_WHO_B,
  DM_WHO_TIME
} from "@/components/core/DiscordMessage/DiscordMessage.constants";
import { useDiscordMessage } from "@/components/core/DiscordMessage/DiscordMessage.hooks";
import type { IDiscordMessageProps } from "@/components/core/DiscordMessage/DiscordMessage.types";
import { ButtonPicture } from "@/components/ui/Button/index";
import { Icon } from "@/components/ui/Icon/index";

export function DiscordMessage({
  children,
  buttons,
  primary,
  time,
  tapped
}: IDiscordMessageProps) {
  const view = useDiscordMessage({ buttons, primary, tapped });
  const buttonsItems = view.buttons.map((button) => (
    <span
      key={button.label}
      className={cn(DM_BTN, button.faded && DM_BTN_FADED)}
    >
      <ButtonPicture variant={button.variant} size='small'>
        {button.tapped && <Icon name='tick' />}
        {button.label}
      </ButtonPicture>
    </span>
  ));

  return (
    <div className={DM} aria-label={COPY.label}>
      <img className={DM_IMG} src='/sigil.png' alt='' />
      <div className={DM_BODY}>
        <div className={DM_WHO}>
          <b className={DM_WHO_B}>{COPY.who}</b>
          <span className={DM_WHO_APP}>{COPY.app}</span>
          {time !== undefined && <span className={DM_WHO_TIME}>{time}</span>}
        </div>
        <p className={DM_TEXT}>{children}</p>
        {buttonsItems.length > 0 && (
          <div className={DM_BTNS}>{buttonsItems}</div>
        )}
      </div>
    </div>
  );
}

export default DiscordMessage;
