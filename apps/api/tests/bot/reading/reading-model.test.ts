import { describe, expect, test } from "bun:test";
import { Type, type Static } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import { READING_MODEL } from "../../../src/bot/reading/reading-model.constants";
import { openRouterReader } from "../../../src/bot/reading/reading-model";
import { type IFetch } from "../../../src/bot/reading/reading-model.types";
import { TOOL_NAME } from "../../../src/bot/reading/reading.constants";
import { must } from "../../helpers/must";

// A fetch stand-in that answers with the given body and status, and keeps every request it was asked.
function fake(answer: unknown, status = 200) {
  const calls: { url: string; init: RequestInit }[] = [];

  const fetcher: IFetch = (url, init) => {
    calls.push({ url, init });

    return Promise.resolve(new Response(JSON.stringify(answer), { status }));
  };

  return { calls, fetcher };
}

// The shape of the request body this reader sends; a body of another shape fails the test.
const SentBody = Type.Object({
  model: Type.String(),
  tool_choice: Type.Unknown(),
  tools: Type.Array(
    Type.Object({ function: Type.Object({ name: Type.String() }) })
  ),
  provider: Type.Unknown(),
  messages: Type.Array(Type.Object({ role: Type.String() })),
});

// The JSON text a request was sent with, read as the shape above.
function sentBody(init: RequestInit): Static<typeof SentBody> {
  const text = typeof init.body === "string" ? init.body : "";
  const raw: unknown = JSON.parse(text);

  return Value.Parse(SentBody, raw);
}

const toolCall = (args: string) => ({
  choices: [
    {
      message: {
        tool_calls: [{ function: { name: TOOL_NAME, arguments: args } }],
      },
    },
  ],
});

describe("the OpenRouter reader", () => {
  test("forces the one tool, refuses data-keeping providers, and returns the tool's arguments", async () => {
    const { calls, fetcher } = fake(
      toolCall('{"kind":"command","command":"raids"}')
    );
    const out = await openRouterReader("key-1", undefined, fetcher).read({
      system: "rules",
      user: "when is the next raid?",
    });

    expect(out).toEqual({ kind: "command", command: "raids" });
    const sent = must(calls[0], "calls[0]");

    expect(sent.url).toBe("https://openrouter.ai/api/v1/chat/completions");
    expect(new Headers(sent.init.headers).get("authorization")).toBe(
      "Bearer key-1"
    );
    const body = sentBody(sent.init);

    expect(body.model).toBe(READING_MODEL);
    expect(body.tool_choice).toEqual({
      type: "function",
      function: { name: TOOL_NAME },
    });
    expect(must(body.tools[0], "the tool").function.name).toBe(TOOL_NAME);
    expect(body.provider).toEqual({ data_collection: "deny" });
    expect(body.messages.map((message) => message.role)).toEqual([
      "system",
      "user",
    ]);
  });

  test("another model can be named; no tool call or broken arguments read as nothing", async () => {
    const named = fake(toolCall("{}"));

    await openRouterReader("k", "other/model", named.fetcher).read({
      system: "s",
      user: "u",
    });
    expect(sentBody(must(named.calls[0], "named.calls[0]").init)).toMatchObject(
      {
        model: "other/model",
      }
    );
    expect(
      await openRouterReader(
        "k",
        undefined,
        fake({ choices: [{ message: { content: "hello" } }] }).fetcher
      ).read({ system: "s", user: "u" })
    ).toBeNull();
    expect(
      await openRouterReader(
        "k",
        undefined,
        fake(toolCall("{not json")).fetcher
      ).read({
        system: "s",
        user: "u",
      })
    ).toBeNull();
  });

  test("a refused request is an error, which the bot answers with its buttons", async () => {
    await expect(
      openRouterReader(
        "k",
        undefined,
        fake({ error: "no credit" }, 402).fetcher
      ).read({
        system: "s",
        user: "u",
      })
    ).rejects.toThrow("402");
  });
});
