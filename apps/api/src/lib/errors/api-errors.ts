import { HttpError } from "./http-error";

/*
 * The one way to raise an HTTP-mapped error. Each factory fixes the status code
 * the API already returns for that case, so call sites name the situation, not the number.
 */
export const ApiErrors = {
  badRequest: (message: string): HttpError => new HttpError(400, message),
  unauthorized: (message: string): HttpError => new HttpError(401, message),
  forbidden: (message: string): HttpError => new HttpError(403, message),
  notFound: (message: string): HttpError => new HttpError(404, message),
  locked: (message: string): HttpError => new HttpError(423, message),
  conflict: (message: string): HttpError => new HttpError(409, message),
  tooManyRequests: (message: string): HttpError => new HttpError(429, message),
  internal: (message: string): HttpError => new HttpError(500, message),
  badGateway: (message: string): HttpError => new HttpError(502, message),
  serviceUnavailable: (message: string): HttpError =>
    new HttpError(503, message),
};
