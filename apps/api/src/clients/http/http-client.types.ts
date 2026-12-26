// The one place that turns an HTTP status into an IntegrationError. Clients pass their own fetch in tests.
export type FetchLike = (
  input: string,
  init?: RequestInit
) => Promise<Response>;
