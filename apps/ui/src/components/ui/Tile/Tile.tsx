/**
 * One choice of several, as a tile: pick a `variant`. `Tile` is a button, `TileBox` the same tile shown without one,
 * `TileImage` the picture that fills a `cover` tile. The looks are a closed set: no `className`, no `style`;
 * the parent places the tile. `colour` is the one value that comes from data.
 */
import { cn } from "@/lib/classnames/cn";

import { tileImageVariants, tileVariants } from "./Tile.constants";
import type {
  ITileBoxProps,
  ITileImageProps,
  ITileLook,
  ITileProps
} from "./Tile.types";

function lookOf({ variant, on, colour }: ITileLook) {
  return {
    className: cn(tileVariants({ variant, on })),
    style:
      colour === undefined ? undefined : Object.fromEntries([["--c", colour]])
  };
}

export function Tile({
  variant,
  on,
  colour,
  type = "button",
  ...rest
}: ITileProps) {
  return <button type={type} {...lookOf({ variant, on, colour })} {...rest} />;
}

export function TileBox({ variant, on, colour, ...rest }: ITileBoxProps) {
  return <div {...lookOf({ variant, on, colour })} {...rest} />;
}

export function TileImage({ on, ...rest }: ITileImageProps) {
  return <img className={tileImageVariants({ on })} {...rest} />;
}

export default Tile;
