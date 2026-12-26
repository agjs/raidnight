/*
 * The OpenRouter adapter for the reader. The only file here that talks to the network. Built only when
 * OPENROUTER_API_KEY is set (see start.ts); the tests use a fake ReadingModel instead.
 */

/**
 * The cheap model Tinkercaster's assistant already runs on; it supports a forced tool call.
 *  READING_MODEL in the environment names another.
 */
export const READING_MODEL = "deepseek/deepseek-v4.1-flash";

export const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
