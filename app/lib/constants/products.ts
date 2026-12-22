export const productCategories = [
  'Generators',
  'Mowers',
  'Pressure Washers',
  'Water Pumps',
  'Demolition Breakers',
  'Ladders',
] as const;

export const sampleCategories: string[] = ['All', ...productCategories];

export function isStoreCategory(category: string): boolean {
  return productCategories.some((allowed) => allowed === category);
}
