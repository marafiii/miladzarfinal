/**
 * Converts a string into a URL-safe slug.
 * Supports Latin characters. Persian/Arabic chars are stripped
 * (caller should provide a transliterated name when needed).
 */
export function generateSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')        // spaces and underscores → hyphen
    .replace(/[^a-z0-9\-]/g, '')   // remove non-ASCII
    .replace(/--+/g, '-')           // collapse consecutive hyphens
    .replace(/^-|-$/g, '');         // strip leading/trailing hyphens
}
