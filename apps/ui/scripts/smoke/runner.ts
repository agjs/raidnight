/*
 * Runs one named check and prints its line. A failed check is counted and the run goes on, so one report lists all of them.
 */
import { getErrorMessage } from "./errors";

export interface IResults {
  passed: number;
  readonly failures: string[];
}

export type CheckFn = (
  name: string,
  fn: () => Promise<void> | void
) => Promise<void>;

export function createCheck(results: IResults): CheckFn {
  return async function check(name, fn) {
    try {
      await fn();
      results.passed++;
      console.log(`ok    ${name}`);
    } catch (error) {
      results.failures.push(name);
      console.log(`FAIL  ${name}\n      ${getErrorMessage(error)}`);
    }
  };
}
