import { type db } from "../../clients/postgres/connection";

export type ITransaction = Parameters<
  Parameters<ReturnType<typeof db>["transaction"]>[0]
>[0];
