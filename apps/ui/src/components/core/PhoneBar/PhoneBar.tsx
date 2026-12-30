/*
 * The pages of a community on a phone: a bar fixed to the bottom of the screen, where the thumb is. A wide screen
 * has the same pages in the top bar and never shows this one.
 */
import { Link } from "react-router-dom";

import { cn } from "@/lib/classnames/cn";

import { PHONE_BAR_COPY } from "@/components/core/PhoneBar/PhoneBar.constants";
import { usePhoneBar } from "@/components/core/PhoneBar/PhoneBar.hooks";
import { Icon } from "@/components/ui/Icon/index";

const ITEM =
  "flex min-h-12 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted no-underline";

function PhoneBar() {
  const items = usePhoneBar().map((item) => (
    <Link
      key={item.to}
      to={item.to}
      className={cn(ITEM, item.isOn && "text-brass")}
      aria-current={item.isOn ? "page" : undefined}
    >
      <Icon name={item.icon} size={20} />
      {item.label}
    </Link>
  ));

  return (
    <nav
      className='fixed inset-x-0 bottom-0 z-30 flex border-t border-rule bg-page/95 px-2 pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur-md min-[801px]:hidden'
      aria-label={PHONE_BAR_COPY.label}
    >
      {items}
    </nav>
  );
}

export default PhoneBar;
