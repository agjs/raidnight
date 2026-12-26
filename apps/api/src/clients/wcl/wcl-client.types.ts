/*
 * Warcraft Logs v2 GraphQL API, client credentials. Host, token path and query shapes come from
 * docs/research/apis.md and are NOT yet confirmed with real keys (see the README checklist). The
 * rankings JSON in particular is a guess until a real report has been read once.
 */

// What the rest of the code needs. Tests pass a fake with the same shape. Each returns the raw `data` payload.
export interface IWclApi {
  reportSummary: (code: string) => Promise<unknown>;
  reportRankings: (code: string) => Promise<unknown>;
  recentReports: (
    name: string,
    serverSlug: string,
    serverRegion: string
  ) => Promise<unknown>;
}
