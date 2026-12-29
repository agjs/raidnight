import {
  DEFAULT_SERVER_TIME_ZONE,
  SERVER_TIME_ZONE,
} from "./server-time.constants";

function isRegion(region: string): region is keyof typeof SERVER_TIME_ZONE {
  return region in SERVER_TIME_ZONE;
}

/** The time zone of a region's realms; the default for a region we do not know. */
export function serverTimeZoneOf(region: string): string {
  return isRegion(region) ? SERVER_TIME_ZONE[region] : DEFAULT_SERVER_TIME_ZONE;
}
