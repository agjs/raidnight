export const LOST_ART_SRC = "/lost.jpg";

export const LOST_CLASS = {
  page: "flex flex-col items-center px-0 pt-2 pb-[72px] text-center",
  art: "block aspect-[3/2] w-[min(680px,100%)] [mask-image:radial-gradient(ellipse_at_center,#000_45%,transparent_72%)] object-cover",
  title:
    "mx-0 -mt-7 mb-2.5 text-[clamp(30px,5vw,44px)] leading-[1.1] tracking-[-0.02em]",
  line: "m-0 text-[17px] text-muted",
  actions: "mt-7 flex flex-wrap justify-center gap-2.5"
} as const;
