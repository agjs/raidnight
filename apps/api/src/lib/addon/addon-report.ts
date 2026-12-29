/*
 * What a pasted report says about a raid. Reading it is addon-report.read; matching names and bosses is
 * addon-report.match; the outcome is addon-report.outcome. This module is the one import path.
 */
export { isHow, readReport } from "./addon-report.read";
export { LATE_AFTER_SECONDS, outcomeOf } from "./addon-report.outcome";
