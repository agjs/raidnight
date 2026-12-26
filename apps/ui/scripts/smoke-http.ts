/*
 * End-to-end smoke test of the typed API client (src/lib/api/client.ts) against a running server.
 * Signs in as Quill (member), Vexa (leader), Brakk (admin) and Mendra (sign-out only), calls the API's routes
 * through createApiClient, asserts shapes and the role rules, and prints one line per check.
 *
 * Database: it needs a FRESHLY DEV-SEEDED database and refuses to run otherwise (Hyjal Summit must be proposed).
 * Reset first: `bun run db:dev-seed` from the repository root. The run then changes the sample data: the line-up checks pin Quill's
 * place and undo it, which leaves "Sat out by Vexa" and group-move decision records behind, so a second run needs another reset.
 *
 * Usage (from the repository root, with the server running): bun run smoke       Server: API_URL, default http://localhost:3000
 * The checks live in scripts/smoke/; this file only starts the run.
 */
import { runSmoke } from "./smoke/run";

runSmoke().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
