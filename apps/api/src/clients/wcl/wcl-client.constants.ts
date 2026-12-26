export const REPORT_QUERY = `query Report($code: String!) {
  reportData { report(code: $code) {
    code title startTime endTime
    fights(killType: Encounters) { id encounterID name kill startTime endTime fightPercentage }
    masterData { actors(type: "Player") { id name type subType } }
  } }
}`;

export const RANKINGS_QUERY = `query Rankings($code: String!) {
  reportData { report(code: $code) { code rankings(playerMetric: dps) } }
}`;

export const RECENT_QUERY = `query Recent($name: String!, $slug: String!, $region: String!) {
  characterData { character(name: $name, serverSlug: $slug, serverRegion: $region) {
    name recentReports(limit: 10) { data { code title startTime endTime } }
  } }
}`;
