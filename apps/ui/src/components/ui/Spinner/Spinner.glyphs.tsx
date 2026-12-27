/**
 * What a spinner draws, one drawing per kind, all in a 24 by 24 box and in the one colour of the text round it.
 * Every shape here is the app's own geometry: nothing is taken from a game's art.
 */
import { SPINNER_PART, SPINNER_PIPS } from "./Spinner.constants";
import type { ISpinnerGlyphProps } from "./Spinner.types";

/* The ring the app uses: a faint circle and a quarter of it that turns (the turn is on the whole drawing). */
function RingGlyph() {
  return (
    <g strokeWidth={3}>
      <circle cx='12' cy='12' r='9' opacity='.25' />
      <path d='M21 12a9 9 0 0 0-9-9' />
    </g>
  );
}

/* The moon of the logo: a shadow crosses it, so it wanes to nothing and waxes back to full. */
function MoonGlyph({ maskId }: Pick<ISpinnerGlyphProps, "maskId">) {
  return (
    <g transform='rotate(-25 12 12)'>
      <mask id={maskId}>
        <circle cx='12' cy='12' r='9.5' fill='#fff' stroke='none' />
        <circle
          className={SPINNER_PART.moonShadow}
          cx='12'
          cy='12'
          r='9.5'
          fill='#000'
          stroke='none'
          transform='translate(-6 0)'
        />
      </mask>
      <circle cx='12' cy='12' r='8.75' strokeWidth={1.5} opacity='.3' />
      <circle
        cx='12'
        cy='12'
        r='9.5'
        fill='currentColor'
        stroke='none'
        mask={`url(#${maskId})`}
      />
    </g>
  );
}

/*
 * Sand runs from the top bulb to the bottom one, then the glass turns over. A full bulb is solid to the middle of
 * its walls, so no seam shows between sand and glass at a small size. The still picture is scaled round the same
 * point the moving one is (`transform-origin` in `SPINNER_PART`).
 */
function HourglassGlyph() {
  return (
    <g className={SPINNER_PART.glass}>
      <path d='M6 3.5h12M6 20.5h12M6.8 3.5 12 12l-5.2 8.5M17.2 3.5 12 12l5.2 8.5' />
      <g fill='currentColor' stroke='none'>
        <path
          className={SPINNER_PART.sandOut}
          d='M6.8 3.5h10.4L12 12z'
          transform='scale(.62)'
        />
        <path
          className={SPINNER_PART.sandIn}
          d='M6.8 20.5h10.4L12 12z'
          transform='scale(.62)'
        />
      </g>
    </g>
  );
}

/* A lantern: its flame rises and falls, and the glass round it glows with it. */
function LanternGlyph() {
  return (
    <g>
      <path d='M9.5 6.6V5.5a2.5 2.5 0 0 1 5 0v1.1' strokeWidth={1.8} />
      <path d='M5 7.2h14M5 20.6h14M6.6 7.4v13M17.4 7.4v13' />
      <g fill='currentColor' stroke='none'>
        <path
          className={SPINNER_PART.glow}
          d='M6.6 7.2h10.8v13.4H6.6z'
          opacity='.14'
        />
        <path
          className={SPINNER_PART.flame}
          d='M12 9.8c2 2.1 3 3.5 3 5.1a3 3 0 0 1-6 0c0-1.6 1-3 3-5.1z'
        />
      </g>
    </g>
  );
}

function Pips() {
  return SPINNER_PIPS.map((pip) => (
    <circle
      key={pip.className}
      className={pip.className}
      cx={pip.cx}
      cy={pip.cy}
      r='2.4'
    />
  ));
}

/* A ready check: five places light up one after the other until the group is whole, then it starts again. */
function PipsGlyph() {
  return (
    <g fill='currentColor' stroke='none'>
      <Pips />
    </g>
  );
}

/* Two notched rings turning against each other at different speeds, as the plates of an astrolabe do. */
function RunesGlyph() {
  return (
    <g strokeLinecap='butt'>
      <circle
        className={SPINNER_PART.ringOuter}
        cx='12'
        cy='12'
        r='9.5'
        strokeDasharray='20 3.6 32.49 3.6'
      />
      <circle
        className={SPINNER_PART.ringInner}
        cx='12'
        cy='12'
        r='4.5'
        strokeDasharray='22.27 6'
      />
    </g>
  );
}

/* A cast bar: it fills from the left, holds for a moment when full, and starts again. */
function CastGlyph() {
  return (
    <g strokeWidth={6}>
      <path d='M5 12h14' opacity='.28' />
      <path
        className={SPINNER_PART.cast}
        d='M5 12h14'
        strokeDasharray='14 40'
        strokeDashoffset='6'
      />
    </g>
  );
}

export function SpinnerGlyph({ kind, maskId }: ISpinnerGlyphProps) {
  switch (kind) {
    case "moon":
      return <MoonGlyph maskId={maskId} />;
    case "hourglass":
      return <HourglassGlyph />;
    case "lantern":
      return <LanternGlyph />;
    case "pips":
      return <PipsGlyph />;
    case "runes":
      return <RunesGlyph />;
    case "cast":
      return <CastGlyph />;
    case "ring":
      return <RingGlyph />;
  }
}
