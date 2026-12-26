/*
 * The OpenRouter adapter for the reader. The only file here that talks to the network. Built only when
 * OPENROUTER_API_KEY is set (see start.ts); the tests use a fake ReadingModel instead.
 */
import { ENDPOINT, READING_MODEL } from "./reading-model.constants";
import { type IFetch, type IReadingModel } from "./reading-model.types";
import { TOOL_NAME } from "./reading.constants";
import { READING_TOOL_DESCRIPTION } from "./reading-prompt.constants";
import { READING_SCHEMA } from "./reading-schema.constants";

// The model's answer did not come back in the expected shape or with a non-success status.
export class ReadingModelError extends Error {}

// A property of an unknown value, or undefined when the value is not an object.
function field(value: unknown, key: string): unknown {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const property: unknown = Reflect.get(value, key);

  return property;
}

// The items of a value that is a list, or an empty list.
function listOf(value: unknown): unknown[] {
  return isList(value) ? value : [];
}

function isList(value: unknown): value is unknown[] {
  return Array.isArray(value);
}

// The arguments of the tool call the model made, as text; null when it made none.
function toolArgumentsOf(body: unknown): string | null {
  const choices = field(body, "choices");
  const firstChoice = listOf(choices).at(0);
  const toolCalls = listOf(field(field(firstChoice, "message"), "tool_calls"));
  const call = toolCalls.find(
    (candidate) => field(field(candidate, "function"), "name") === TOOL_NAME
  );
  const args = field(field(call, "function"), "arguments");

  return typeof args === "string" && args !== "" ? args : null;
}

function requestBody(model: string, system: string, user: string) {
  return JSON.stringify({
    model,
    max_tokens: 300,
    temperature: 0,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    tools: [
      {
        type: "function",
        function: {
          name: TOOL_NAME,
          description: READING_TOOL_DESCRIPTION,
          parameters: READING_SCHEMA,
        },
      },
    ],
    tool_choice: { type: "function", function: { name: TOOL_NAME } },
    // players' messages are not kept or trained on by whoever serves the model
    provider: { data_collection: "deny" },
  });
}

export function openRouterReader(
  apiKey: string,
  model: string = READING_MODEL,
  fetcher: IFetch = fetch
): IReadingModel {
  return {
    async read({ system, user }) {
      const response = await fetcher(ENDPOINT, {
        method: "POST",
        signal: AbortSignal.timeout(15_000),
        headers: {
          authorization: `Bearer ${apiKey}`,
          "content-type": "application/json",
        },
        body: requestBody(model, system, user),
      });

      if (!response.ok) {
        throw new ReadingModelError(
          `reading model answered ${response.status}`
        );
      }

      const args = toolArgumentsOf(await response.json());

      if (args === null) {
        return null;
      }

      try {
        const parsed: unknown = JSON.parse(args);

        return parsed;
      } catch {
        return null;
      }
    },
  };
}
