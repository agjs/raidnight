/**
 * The row of covers, one of them chosen: the picture at the top of the profile.
 */
import { Tile, TileImage } from "@/components/ui/Tile/index";

import { COPY } from "@/features/you/components/CoverPicker/CoverPicker.constants";
import { useCoverPicker } from "@/features/you/components/CoverPicker/CoverPicker.hooks";
import type { ICoverPickerProps } from "@/features/you/components/CoverPicker/CoverPicker.types";

export function CoverPicker({ covers }: ICoverPickerProps) {
  const buttons = useCoverPicker(covers);

  const buttonsItems = buttons.map((button) => (
    <Tile
      key={button.key}
      variant='cover'
      role='radio'
      aria-checked={button.isOn}
      on={button.isOn}
      onClick={button.onSelect}
    >
      <TileImage src={button.src} alt='' loading='lazy' on={button.isOn} />
      <span className='absolute bottom-[7px] left-2.5 text-[12.5px] font-bold text-fg [text-shadow:0_1px_8px_#000,0_0_2px_#000]'>
        {button.name}
      </span>
    </Tile>
  ));

  return (
    <div
      className='grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-2.5'
      role='radiogroup'
      aria-label={COPY.label}
    >
      {buttonsItems}
    </div>
  );
}

export default CoverPicker;
