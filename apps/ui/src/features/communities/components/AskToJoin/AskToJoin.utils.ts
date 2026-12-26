/** An empty message is sent as no message at all. */
export function messageOrNull(message: string): string | null {
  const trimmed = message.trim();

  if (trimmed === "") {
    return null;
  }

  return trimmed;
}

export function requestSentToast(communityName: string): string {
  return `Your request went to ${communityName}.`;
}
