---
title: Open items
---

# Open items

Bugs and gaps found during the server rework and the gate work. Each one is known, is not fixed in the rework, and
has a proposed fix. Remove an item when its fix lands.

1. **Profile save writes the name before it validates the professions.** `apps/api/src/api/profile/profile-character.service.ts`
   (`saveCharacter`). A save with a bad profession can leave the name changed. Proposed fix: validate every field first,
   then write both in one transaction.
2. **A malformed Battle.net profile link fails the whole account read.** `apps/api/src/api/battlenet/` (account read; find the parse of the profile links there).
   One bad link should drop that link, not the others. Proposed fix: parse each link on its own and skip the one that
   does not parse, with a log line.
3. **A community with no active admin makes a join request fail.** `apps/api/src/api/communities/communities-join-requests.service.ts`.
   Proposed fix: refuse early with a clear message, or route the request to the owner when no admin is active.
4. **The sign-out cookie lacks `Secure` in production.** `apps/api/src/api/auth/auth.routes.ts` (`clearedSessionCookie`).
   The session cookie gets `Secure` in production (`sessionCookieFor`), the cleared one does not. Proposed fix: add
   `Secure` the same way, from `isProduction`.
5. **Lineup wording "moved to group undefined".** `apps/api/src/api/lineup/lineup-describe.utils.ts`. The message reads a group that is not set.
   Proposed fix: name the group the player was moved to, or drop the group part when it is not known.
6. **`saveLeadSettings` can write part of a request.** `apps/api/src/api/lead/lead-settings.service.ts`. An unknown key
   after valid ones leaves the valid ones saved. Proposed fix: check every key first, then write all of them in one
   transaction.
7. **The rate limiter trusts `x-forwarded-for` when no edge header is present.** `apps/api/src/middleware/rate-limit.ts`
   (`clientKey`). Behind Cloudflare, `cf-connecting-ip` is set and the header is not used. Anywhere else, a caller can
   send any `x-forwarded-for` and get a fresh counter for each request. Proposed fix: take the forwarded address only
   from a proxy the deployment names (a setting), and otherwise use the socket address.
8. **Validation runs before the session check on some routes.** A request with no session and a bad body gets 422, not
   401. The body is not data either way, so this is minor. Proposed fix: move the session check ahead of body
   validation for routes that need a session (Elysia `beforeHandle`).
