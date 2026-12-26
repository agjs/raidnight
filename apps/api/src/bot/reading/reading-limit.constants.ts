/*
 * How often typed messages are sent to the model. Every read is a paid call, so one player cannot spend the
 * budget, and all players together cannot pass a daily ceiling. Kept in memory: the bot is one process, and a
 * restart only forgets the counts. Pure apart from the clock it is given.
 */
export const READS_PER_WINDOW = 10;

export const READS_PER_DAY = 50;

export const ALL_READS_PER_DAY = 2000;
