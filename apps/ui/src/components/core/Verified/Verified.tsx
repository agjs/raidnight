/**
 * The mark beside a name that Blizzard has confirmed belongs to its player.
 */
import { useVerifiedView } from "@/components/core/Verified/Verified.hooks";
import { Icon } from "@/components/ui/Icon/index";

export function Verified() {
  const view = useVerifiedView();

  return (
    <span
      className='ml-[.3em] inline-grid size-[.62em] min-h-4 min-w-4 place-items-center rounded-full bg-brass align-[.12em] text-ink'
      title={view.title}
    >
      <Icon name='tick' size='62%' bold />
      <span className='absolute size-px overflow-hidden whitespace-nowrap [clip:rect(0_0_0_0)]'>
        {view.label}
      </span>
    </span>
  );
}

export default Verified;
