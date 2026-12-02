export const MIN_SEARCH_QUERY_LENGTH = 3;

export function normalizeSearchQuery(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

// whitespace does not count toward the minimum-length requirement,
export function isSearchQueryValid(input: string): boolean {
  return input.replace(/\s+/g, '').length >= MIN_SEARCH_QUERY_LENGTH;
}
