/**
 * A quiet filled panel. Its heading is a `Cap` with `gap='md'`. Its look is closed: no `className`, no `style`.
 */
import { cardVariants } from "./Card.constants";
import type { ICardProps } from "./Card.types";

export function Card({ as: Tag = "section", gap, ...rest }: ICardProps) {
  return <Tag className={cardVariants({ gap })} {...rest} />;
}

export default Card;
