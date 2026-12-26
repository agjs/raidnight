// Replies to the slash commands. Each one is a short line and the controls for it.
export interface IRaidLine {
  raidId: string;
  name: string;
  startsAt: number;
  standing: "in" | "out" | "free" | "busy";
  counted: boolean;
  held?: string[];
}
