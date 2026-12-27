import { useCallback, useState } from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { classColour } from "@/lib/game/classes.colour";
import { SAMPLE_PLAYERS, SAMPLE_RAIDS } from "@/lib/stories/Sample.constants";
import { Specimen, Specimens } from "@/lib/stories/Specimen";

import { ClassIcon } from "@/components/core/ClassIcon/index";
import { Crest } from "@/components/core/Crest/index";
import { Icon } from "@/components/ui/Icon/index";

import { Tile, TileBox, TileImage } from "./Tile";

const [BRAKK, MENDRA, VEXA] = SAMPLE_PLAYERS;
const [ONYXIA, BARROW] = SAMPLE_RAIDS;

const meta = {
  title: "UI/Tile",
  component: Tile,
  args: {
    variant: "choice",
    colour: classColour(BRAKK.cls),
    children: (
      <>
        <ClassIcon cls={BRAKK.cls} size={44} />
        <span>
          <b>{BRAKK.cls}</b>
          <small>Tank or melee</small>
        </span>
      </>
    )
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["choice", "art", "cover", "preset", "crest"]
    }
  }
} satisfies Meta<typeof Tile>;

export default meta;

type IStory = StoryObj<typeof meta>;

export const Default: IStory = {};

const CLASSES = [BRAKK, MENDRA, VEXA] as const;

interface IClassTileProps {
  cls: (typeof CLASSES)[number]["cls"];
  chosen: string;
  onChosen: (cls: string) => void;
}

function ClassTile({ cls, chosen, onChosen }: IClassTileProps) {
  const pick = useCallback(() => {
    onChosen(cls);
  }, [cls, onChosen]);

  return (
    <Tile
      variant='choice'
      on={chosen === cls}
      colour={classColour(cls)}
      aria-pressed={chosen === cls}
      onClick={pick}
    >
      <ClassIcon cls={cls} size={44} />
      <span>
        <b>{cls}</b>
      </span>
    </Tile>
  );
}

function ClassTiles() {
  const [chosen, setChosen] = useState<string>(BRAKK.cls);
  const tiles = CLASSES.map((player) => (
    <ClassTile
      key={player.cls}
      cls={player.cls}
      chosen={chosen}
      onChosen={setChosen}
    />
  ));

  return <div className='grid grid-cols-3 gap-2.5'>{tiles}</div>;
}

/** Each variant, chosen (`on`) and not. Press a class tile to choose it. */
export const AllVariants: IStory = {
  name: "All variants",
  render: () => (
    <Specimens stacked>
      <Specimen label='choice: tinted by the class colour (press one)' wide>
        <ClassTiles />
      </Specimen>
      <Specimen
        label='choice, no colour: on, off, and a tile box (not a button)'
        wide
      >
        <div className='grid grid-cols-3 gap-2.5'>
          <Tile variant='choice' on aria-pressed>
            <Icon name='users' />
            <span>
              <b>Private</b>
              <small>Invite only</small>
            </span>
          </Tile>
          <Tile variant='choice' aria-pressed={false}>
            <Icon name='grid' />
            <span>
              <b>Public</b>
              <small>Anyone can ask to join</small>
            </span>
          </Tile>
          <TileBox variant='choice' colour={classColour(MENDRA.cls)} on>
            <ClassIcon cls={MENDRA.cls} size={44} />
            <span>
              <b>{MENDRA.name}</b>
              <small>A tile box</small>
            </span>
          </TileBox>
        </div>
      </Specimen>
      <Specimen label='art: on and off' wide>
        <div className='grid grid-cols-2 gap-2.5'>
          <Tile variant='art' on aria-pressed>
            <b>{ONYXIA.name}</b>
            <img src='hero-onyxias-lair.jpg' alt='' />
          </Tile>
          <Tile variant='art' aria-pressed={false}>
            <b>{BARROW.name}</b>
            <img src='hero-barrow-deeps.jpg' alt='' />
          </Tile>
        </div>
      </Specimen>
      <Specimen label='cover: on and off' wide>
        <div className='grid grid-cols-3 gap-3'>
          <Tile
            variant='cover'
            on
            role='radio'
            aria-checked
            aria-label='Moonlit forest'
          >
            <TileImage src='cover-moonlit-forest.jpg' alt='' on />
          </Tile>
          <Tile
            variant='cover'
            role='radio'
            aria-checked={false}
            aria-label='Snow peaks'
          >
            <TileImage src='cover-snow-peaks.jpg' alt='' />
          </Tile>
          <Tile
            variant='cover'
            role='radio'
            aria-checked={false}
            aria-label='Harbour at night'
          >
            <TileImage src='cover-harbour-night.jpg' alt='' />
          </Tile>
        </div>
      </Specimen>
      <Specimen label='preset: on and off' wide>
        <div className='grid grid-cols-2 gap-2.5'>
          <Tile variant='preset' on aria-pressed>
            <b>Regulars first</b>
            <small>Those who come most often play first.</small>
          </Tile>
          <Tile variant='preset' aria-pressed={false}>
            <b>First to sign up</b>
            <small>In the order people signed up.</small>
          </Tile>
        </div>
      </Specimen>
      <Specimen label='crest: on and off'>
        <div className='flex gap-2'>
          <Tile variant='crest' on role='radio' aria-checked aria-label='Owl'>
            <Crest crest='owl' size={40} />
          </Tile>
          <Tile
            variant='crest'
            role='radio'
            aria-checked={false}
            aria-label='Wolf'
          >
            <Crest crest='wolf' size={40} />
          </Tile>
          <Tile
            variant='crest'
            role='radio'
            aria-checked={false}
            aria-label='Anvil'
          >
            <Crest crest='anvil' size={40} />
          </Tile>
        </div>
      </Specimen>
    </Specimens>
  )
};
