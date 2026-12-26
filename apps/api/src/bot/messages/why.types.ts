// "Why?" in plain words. The text comes from the stored decision record; this only lays it out.
export interface IWhyView {
  title: string;
  paragraphs: string[];
  site: string;
  raidId: string | null;
}
