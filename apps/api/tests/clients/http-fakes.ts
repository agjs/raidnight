import { IntegrationError } from "../../src/clients/http/integration-errors";
import { type FetchLike } from "../../src/clients/http/http-client.types";

/** One request a fake fetch received. */
export interface IRecordedCall {
  url: string;
  init?: RequestInit;
}

export const jsonResponse = (
  body: unknown,
  status = 200,
  headers: Record<string, string> = {}
): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });

/** A fake fetch that records every call and answers with the handler's response. No network. */
export function fakeFetch(
  handler: (
    url: string,
    init: RequestInit | undefined,
    callNumber: number
  ) => Response | Promise<Response>
): { fetch: FetchLike; calls: IRecordedCall[] } {
  const calls: IRecordedCall[] = [];

  const fetchFn: FetchLike = async (input, init) => {
    calls.push({ url: input, init });

    return handler(input, init, calls.length);
  };

  return { fetch: fetchFn, calls };
}

export function callAt(calls: IRecordedCall[], index: number): IRecordedCall {
  const call = calls[index];

  if (call === undefined) {
    throw new Error(`expected request ${index} to have been made`);
  }

  return call;
}

export function headerOf(call: IRecordedCall, name: string): string | null {
  return new Headers(call.init?.headers).get(name);
}

export function bodyOf(call: IRecordedCall): string {
  const body = call.init?.body;

  if (typeof body !== "string") {
    throw new Error("expected a text request body");
  }

  return body;
}

/** The error a promise rejected with; a test fails when it resolved or rejected with something else. */
export async function integrationErrorOf(
  pending: Promise<unknown>
): Promise<IntegrationError> {
  const outcome = await pending.then(
    () => null,
    (err: unknown) => err
  );

  if (!(outcome instanceof IntegrationError)) {
    throw new Error("expected an IntegrationError");
  }

  return outcome;
}
