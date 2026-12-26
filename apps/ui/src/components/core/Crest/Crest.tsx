/*
 * A community's crest: one emblem in a brass ring, from the painted sheet in public/community-crests.jpg (4 by 4,
 * in the order of the server's domain/crests). Shown beside the community's name wherever it appears.
 */
import { useCrestStyle } from "@/components/core/Crest/Crest.hooks";
import type { ICrestProps } from "@/components/core/Crest/Crest.types";

export function Crest(props: ICrestProps) {
  const style = useCrestStyle(props);

  return (
    <span
      className='inline-block flex-none rounded-full bg-[url(/community-crests.jpg)] bg-[length:400%_400%] bg-no-repeat'
      aria-hidden='true'
      style={style}
    />
  );
}

export default Crest;
