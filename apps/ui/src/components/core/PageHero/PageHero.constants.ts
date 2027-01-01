/*
 * The heading's frame. The classes that name `start-wrap` are the setup steps, which show the same heading a little
 * lower so the step itself stays in view; that wrapper is still known by its old class.
 */
export const HEADER_CLASS =
  "relative mx-0 mb-[30px] flex items-end [.start-wrap_&]:m-0 [.start-wrap_&]:mb-[22px]";
/* Every page has the same short heading, so the page's own content starts high; the setup steps keep theirs. */
export const HEADER_WITH_ART_CLASS =
  "mt-0 min-h-[236px] pt-5 max-[720px]:min-h-[170px] min-[721px]:[.start-wrap_&]:min-h-[250px] max-[720px]:[.start-wrap_&]:min-h-[190px]";
export const HEADER_BARE_CLASS = "mt-0 min-h-0";
export const TEXT_CLASS =
  "relative px-0 pt-0 pb-[26px] [.start-wrap_&]:pb-[14px]";

/*
 * What the heading gives the things put inside it. The rules for h1 and p are written with `:where`, so a class on
 * the element itself wins over them. `hero-act` is the join page's button, still known by its old class.
 */
export const CONTENT_CLASS = [
  "[:where(&)_h1]:m-0 [:where(&)_h1]:leading-[1.05] [:where(&)_h1]:tracking-[-.035em] [:where(&)_h1]:text-fg [:where(&)_h1]:text-shadow-[0_2px_24px_rgba(0,0,0,.7)]",
  "min-[721px]:[:where(&:not(.start-wrap_*))_h1]:text-[44px] max-[720px]:[:where(&:not(.start-wrap_*))_h1]:text-[34px]",
  "min-[721px]:[:where(.start-wrap_&)_h1]:text-[38px] max-[720px]:[:where(.start-wrap_&)_h1]:text-[30px]",
  "[:where(&)_p]:mx-0 [:where(&)_p]:mt-2.5 [:where(&)_p]:mb-0 [:where(&)_p]:text-[15px] [:where(&)_p]:leading-[1.55] [:where(&)_p]:text-fg-soft [:where(&)_p]:text-shadow-[0_1px_16px_rgba(0,0,0,.8)]",
  "[&_.hero-act]:m-0 [&_.hero-act]:mt-[18px] [&_.hero-act]:w-auto"
].join(" ");

/*
 * The painting: pinned to the right of the heading and exactly as tall as it, so its fade ends inside the heading. It fades to nothing on all four sides
 * with eased ramps (the two long gradients, across and down), and a little grain over it hides the steps a dark fade
 * shows.
 */
/* How much of the heading the painting takes: about two thirds, or nearly all of it on a page that is a front door. */
export const HERO_ART_USUAL_CLASS = "-right-6 w-[min(820px,64%)]";
/* A front door is also taller, so the painting has room above and below the words. */
export const HEADER_BROAD_CLASS = "min-[721px]:min-h-[360px]";
export const HERO_ART_BROAD_CLASS = "-right-16 w-[86%] opacity-[.82]";

export const HERO_ART_CLASS = [
  "pointer-events-none absolute top-0 h-full select-none max-[720px]:right-0 max-[720px]:w-full max-[720px]:opacity-50",
  "mask-intersect [mask-image:linear-gradient(to_right,rgba(0,0,0,0.000)_0.0%,rgba(0,0,0,0.009)_4.6%,rgba(0,0,0,0.058)_9.2%,rgba(0,0,0,0.163)_13.8%,rgba(0,0,0,0.317)_18.4%,rgba(0,0,0,0.500)_23.0%,rgba(0,0,0,0.683)_27.6%,rgba(0,0,0,0.837)_32.2%,rgba(0,0,0,0.942)_36.8%,rgba(0,0,0,0.991)_41.4%,rgba(0,0,0,1.000)_46.0%,rgba(0,0,0,1.000)_64.0%,rgba(0,0,0,0.991)_67.6%,rgba(0,0,0,0.942)_71.2%,rgba(0,0,0,0.837)_74.8%,rgba(0,0,0,0.683)_78.4%,rgba(0,0,0,0.500)_82.0%,rgba(0,0,0,0.317)_85.6%,rgba(0,0,0,0.163)_89.2%,rgba(0,0,0,0.058)_92.8%,rgba(0,0,0,0.009)_96.4%,rgba(0,0,0,0.000)_100.0%),linear-gradient(to_bottom,rgba(0,0,0,0.000)_0.0%,rgba(0,0,0,0.009)_3.0%,rgba(0,0,0,0.058)_6.0%,rgba(0,0,0,0.163)_9.0%,rgba(0,0,0,0.317)_12.0%,rgba(0,0,0,0.500)_15.0%,rgba(0,0,0,0.683)_18.0%,rgba(0,0,0,0.837)_21.0%,rgba(0,0,0,0.942)_24.0%,rgba(0,0,0,0.991)_27.0%,rgba(0,0,0,1.000)_30.0%,rgba(0,0,0,1.000)_62.0%,rgba(0,0,0,0.991)_65.8%,rgba(0,0,0,0.942)_69.6%,rgba(0,0,0,0.837)_73.4%,rgba(0,0,0,0.683)_77.2%,rgba(0,0,0,0.500)_81.0%,rgba(0,0,0,0.317)_84.8%,rgba(0,0,0,0.163)_88.6%,rgba(0,0,0,0.058)_92.4%,rgba(0,0,0,0.009)_96.2%,rgba(0,0,0,0.000)_100.0%)]",
  `after:absolute after:inset-0 after:opacity-10 after:mix-blend-overlay after:content-[''] after:bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='220'%20height='220'%3E%3Cfilter%20id='n'%3E%3CfeTurbulence%20type='fractalNoise'%20baseFrequency='.9'%20numOctaves='2'%20stitchTiles='stitch'/%3E%3CfeColorMatrix%20values='0%200%200%200%20.5%200%200%200%200%20.5%200%200%200%200%20.5%200%200%200%201%200'/%3E%3C/filter%3E%3Crect%20width='220'%20height='220'%20filter='url(%23n)'/%3E%3C/svg%3E")]`
].join(" ");

export const HERO_PICTURE_CLASS =
  "block size-full animate-[art-in_.6s_ease_both] object-cover motion-reduce:animate-none";
