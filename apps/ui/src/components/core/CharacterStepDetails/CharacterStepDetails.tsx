/*
 * How you play it: the specs, beside how the character will look in a line-up.
 */
import { STEP_CLASS } from "@/components/core/CharacterStep/CharacterStep.constants";
import type { ICharacterSpecTileView } from "@/components/core/CharacterStep/CharacterStep.types";
import { useCharacterStepDetailsView } from "@/components/core/CharacterStepDetails/CharacterStepDetails.hooks";
import type { ICharacterStepDetailsProps } from "@/components/core/CharacterStepDetails/CharacterStepDetails.types";
import { Cap } from "@/components/ui/Cap/index";
import { Frame } from "@/components/ui/Frame/index";
import { Icon } from "@/components/ui/Icon/index";
import { Tile } from "@/components/ui/Tile/index";

function SpecTile({ tile }: { tile: ICharacterSpecTileView }) {
  return (
    <Tile
      variant='choice'
      on={tile.isOn}
      colour={tile.colour}
      aria-pressed={tile.isOn}
      onClick={tile.onSelect}
    >
      <Icon name={tile.role} />
      <span>
        <b>{tile.name}</b>
        <small>{tile.roleName}</small>
      </span>
    </Tile>
  );
}

export function CharacterStepDetails({
  details,
  top
}: ICharacterStepDetailsProps) {
  const view = useCharacterStepDetailsView();

  const secondTilesItems = (details.secondSpecs?.tiles ?? []).map((tile) => (
    <SpecTile key={tile.id} tile={tile} />
  ));

  const mainTilesItems = details.mainTiles.map((tile) => (
    <SpecTile key={tile.id} tile={tile} />
  ));

  return (
    <div className={STEP_CLASS.setup}>
      <div>
        {top}
        <Cap as='h3' gap='md' lead='always'>
          {view.mainSpec}
        </Cap>
        <div className={STEP_CLASS.tiles}>{mainTilesItems}</div>
        {details.secondSpecs !== null && (
          <>
            <Cap as='h3' gap='md' lead='always'>
              {view.secondSpec}{" "}
              <span className={STEP_CLASS.optional}>{view.optional}</span>
            </Cap>
            <div className={STEP_CLASS.tiles}>
              <Tile
                variant='choice'
                on={details.secondSpecs.noneTile.isOn}
                aria-pressed={details.secondSpecs.noneTile.isOn}
                onClick={details.secondSpecs.noneTile.onSelect}
              >
                <span>
                  <b>{view.noneName}</b>
                  <small>{view.noneHint}</small>
                </span>
              </Tile>
              {secondTilesItems}
            </div>
            <p className={STEP_CLASS.note}>{view.moveNote}</p>
          </>
        )}
      </div>
      <aside className={STEP_CLASS.preview}>
        <Cap gap='md' lead='section'>
          {view.previewHeading}
        </Cap>
        <Frame
          name={details.previewName}
          cls={details.previewCls}
          role={details.previewRole}
          you
        />
        <p className={STEP_CLASS.previewLine}>{details.previewLine}</p>
      </aside>
    </div>
  );
}

export default CharacterStepDetails;
