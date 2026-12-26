import { pingDatabase } from "../../clients/postgres/connection-probe";

export async function databaseReachable(): Promise<boolean> {
  try {
    await pingDatabase();

    return true;
  } catch {
    return false;
  }
}
