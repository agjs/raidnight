/**
 * The painted heading of a page: an illustration on the right that fades into the page on every side, with the
 * page's own heading over its dark left side. If the picture is missing the heading stands alone.
 */
import { HERO_PICTURE_CLASS } from "@/components/core/PageHero/PageHero.constants";
import { usePageHero } from "@/components/core/PageHero/PageHero.hooks";
import type { IPageHeroProps } from "@/components/core/PageHero/PageHero.types";

export function PageHero({
  art,
  wide = false,
  broad = false,
  children
}: IPageHeroProps) {
  const view = usePageHero(art, wide, broad);

  return (
    <header className={view.headerClass}>
      {view.showArt && (
        <div className={view.artClass} aria-hidden='true' key={art}>
          <img
            className={HERO_PICTURE_CLASS}
            src={view.artSrc}
            alt=''
            onError={view.onArtError}
          />
        </div>
      )}
      <div className={view.textClass}>{children}</div>
    </header>
  );
}

export default PageHero;
