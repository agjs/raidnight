/** A promise that is kept after `ms`: the stories' stand-in for a request. */
export function waitFor(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
