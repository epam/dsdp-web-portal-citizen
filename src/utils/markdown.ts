import removeMd from 'remove-markdown';

/**
 * Strips Markdown syntax from a string, returning plain text.
 * Useful for displaying a content excerpt without rendering full Markdown.
 */
export function stripMarkdown(text: string): string {
  return removeMd(text).replace(/\n+/g, ' ').replace(/\s{2,}/g, ' ').trim();
}
