import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * `cn`: merges Tailwind classes and resolves conflicts (`p-2 p-4` becomes `p-4`).
 * Use it for every conditional className built from Tailwind utilities.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
