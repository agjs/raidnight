/**
 * Loot for one raid: what a character can equip, what suits its spec, and the tooltip lines of an
 * item. Scoring and tags follow the prototype's loot screen. Everything comes from our own item data.
 * The concerns live in their own loot.*.ts files; this file is the one the screens import.
 */
export * from "@/lib/loot/loot.types";
export * from "@/lib/loot/loot.labels";
export * from "@/lib/loot/loot.kinds";
export * from "@/lib/loot/loot.equip";
export * from "@/lib/loot/loot.scoring";
export * from "@/lib/loot/loot.stats";
export * from "@/lib/loot/loot.survey";
export * from "@/lib/loot/loot.rows";
export * from "@/lib/loot/loot.tooltip";
export * from "@/lib/loot/loot.card";
export { dropLine, whatWords } from "@/lib/loot/loot.text";
