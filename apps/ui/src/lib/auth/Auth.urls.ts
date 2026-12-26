export function discordLoginUrl(): string {
  return `/api/auth/discord/login?tz=${encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone)}`;
}

/** Discord sign-in for someone who opened an invite link: the server adds them to the community on success. */
export function joinLoginUrl(code: string): string {
  return `${discordLoginUrl()}&invite=${encodeURIComponent(code)}`;
}
