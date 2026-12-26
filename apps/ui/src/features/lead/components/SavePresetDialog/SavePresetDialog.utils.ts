/** A preset needs a name that is not only spaces. */
export function isPresetNameUsable(name: string): boolean {
  return name.trim() !== "";
}
