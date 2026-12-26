import { useCharacter, useSession } from "@/lib/session/Session.queries";

/** The signed-in session, as the shell and its bars read it. */
export function useAccountSession() {
  const { data } = useSession();

  return data;
}

/** The player's own character, as the shell and its bars read it. */
export function useAccountCharacter() {
  const { data } = useCharacter();

  return data;
}
