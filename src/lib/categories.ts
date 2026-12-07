/** Category keys shared by the CMS content, the AI schema and the master directory. */
export const categoryKeys = [
  "appliances",
  "repair_pickup",
  "plumbing",
  "electric",
  "cleaning",
  "office",
  "windows",
  "cargo",
  "snow",
  "roadside",
  "vet",
  "other",
] as const;

export type CategoryKey = (typeof categoryKeys)[number];

export const isCategoryKey = (value: string): value is CategoryKey =>
  (categoryKeys as readonly string[]).includes(value);
