import { TechStackCategory } from 'api/cms';

// categories with more items than this need more than half a row to keep their icons on one line
export const MAX_NARROW_CATEGORY_ITEMS = 4;

export type TechStackRow =
  | { type: 'single'; categories: [TechStackCategory] }
  | { type: 'halves'; categories: [TechStackCategory, TechStackCategory] }
  | { type: 'wideNarrow'; categories: [TechStackCategory, TechStackCategory] };

const isWide = (category: TechStackCategory) => category.items.length > MAX_NARROW_CATEGORY_ITEMS;

/**
 * Lays categories out in rows of up to two:
 * - each wide category is paired with a narrow one (wide sizes to its icons, narrow takes the rest)
 * - remaining narrow categories are paired 50/50
 * - anything left alone (extra wide categories, an odd narrow one) gets a full-width row
 */
export default function buildTechStackRows(categories: TechStackCategory[]): TechStackRow[] {
  const wide = categories.filter(isWide);
  const narrow = categories.filter((category) => !isWide(category));
  const rows: TechStackRow[] = [];

  const pairedCount = Math.min(wide.length, narrow.length);

  for (let i = 0; i < pairedCount; i += 1) {
    rows.push({ type: 'wideNarrow', categories: [wide[i], narrow[i]] });
  }

  // wide categories never share a row with each other, so two wide ones at the end are already split
  wide.slice(pairedCount).forEach((category) => rows.push({ type: 'single', categories: [category] }));

  const restNarrow = narrow.slice(pairedCount);
  for (let i = 0; i < restNarrow.length; i += 2) {
    const next = restNarrow[i + 1];
    rows.push(next
      ? { type: 'halves', categories: [restNarrow[i], next] }
      : { type: 'single', categories: [restNarrow[i]] });
  }

  return rows;
}
