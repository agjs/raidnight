// The real transport over Discord's HTTP API (v10). No dependencies: fetch only.
export const API = "https://discord.com/api/v10";
// The same base as a URL, so paths below it are resolved with `new URL(path, API_ROOT)`.
export const API_ROOT = new URL(`${API}/`);
