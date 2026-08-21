import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * cn — merges Tailwind class names, resolving conflicts intelligently.
 * Combines clsx (conditional classes) with tailwind-merge (deduplication).
 *
 * @param {...any} inputs - Class name strings, arrays, or objects
 * @returns {string} Merged class string
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
