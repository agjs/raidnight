// Returns the tool input the model chose, or null when it chose none. Validation happens in reading.ts.
export interface IReadingModel {
  read: (input: { system: string; user: string }) => Promise<unknown>;
}

// The part of fetch the reader uses: an address and request options in, a response out.
export type IFetch = (url: string, init: RequestInit) => Promise<Response>;
