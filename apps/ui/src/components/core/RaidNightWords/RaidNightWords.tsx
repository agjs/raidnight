import { useWordmark } from "@/components/core/RaidNightWords/RaidNightWords.hooks";

// Whether the words show at all is the frame's choice (the top bar hides them; the bare pages show them).
const WORDS = "flex flex-col leading-[1.15]";
const TAGLINE =
  "inline-flex items-center gap-[3px] text-[11.5px] font-medium tracking-[.01em] whitespace-nowrap text-dim max-[561px]:hidden";

/** The sigil and the name every page of the planner opens with. */
export function RaidNightWords() {
  const wordmark = useWordmark();

  return (
    <>
      <img className='size-10 rounded-full' src='/sigil.png' alt='' />
      <span className={WORDS}>
        <b className='font-bold'>{wordmark.name}</b>
        <small className={TAGLINE}>{wordmark.tagline}</small>
      </span>
    </>
  );
}

export default RaidNightWords;
