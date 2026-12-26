/*
 * The classes to choose from, each as a tile with its class icon and its colour.
 */
import { STEP_CLASS } from "@/components/core/CharacterStep/CharacterStep.constants";
import { useCharacterStepClassTilesView } from "@/components/core/CharacterStepClassTiles/CharacterStepClassTiles.hooks";
import type { ICharacterStepClassTilesProps } from "@/components/core/CharacterStepClassTiles/CharacterStepClassTiles.types";
import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Cap } from "@/components/ui/Cap/index";
import { Tile } from "@/components/ui/Tile/index";

export function CharacterStepClassTiles({
  tiles
}: ICharacterStepClassTilesProps) {
  const view = useCharacterStepClassTilesView();

  const tilesItems = tiles.map((tile) => (
    <Tile
      key={tile.cls}
      variant='choice'
      on={tile.isOn}
      colour={tile.colour}
      aria-pressed={tile.isOn}
      onClick={tile.onSelect}
    >
      <ClassIcon cls={tile.cls} size={54} />
      <b>{tile.cls}</b>
    </Tile>
  ));

  return (
    <>
      <Cap as='h3' gap='md' lead='always'>
        {view.classHeading}
      </Cap>
      <div className={STEP_CLASS.tiles}>{tilesItems}</div>
    </>
  );
}

export default CharacterStepClassTiles;
