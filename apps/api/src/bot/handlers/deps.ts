// What every handler needs from the outside: the site address and the clock (tests set the clock).
export interface IHandlerDeps {
  site: string;
  now: () => number;
}
