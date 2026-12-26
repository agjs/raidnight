/** A non-2xx answer from the API. `message` is the server's `error` text, as the screens show it. */
export class ApiError extends Error {
  public readonly status: number;

  public constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}
