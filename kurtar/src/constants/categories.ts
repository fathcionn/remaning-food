// Seed category catalogue. Mirrors the Firestore `categories` collection so the
// app has sensible defaults even before data loads. Admin can edit these later.
//
// NOTE: The brief's draft data model used `name_ar`; the target market is Turkey,
// so we use `name_tr` + `name_en`.

export interface CategoryDef {
  id: string;
  name_tr: string;
  name_en: string;
  icon: string; // emoji — no icon-font dependency needed
  color: string; // tailwind token hint, used for chips
}

export const CATEGORIES: CategoryDef[] = [
  { id: 'savory', name_tr: 'Tuzlu', name_en: 'Savory', icon: '🍔', color: 'brand' },
  { id: 'sweets', name_tr: 'Tatlı', name_en: 'Sweets', icon: '🍩', color: 'gold' },
  { id: 'bakery', name_tr: 'Fırın', name_en: 'Bakery', icon: '🥖', color: 'brand' },
  { id: 'drinks', name_tr: 'İçecek', name_en: 'Drinks', icon: '🥤', color: 'eco' },
  { id: 'grocery', name_tr: 'Market', name_en: 'Grocery', icon: '🛒', color: 'eco' },
  { id: 'surprise', name_tr: 'Sürpriz Paket', name_en: 'Surprise Bag', icon: '🎁', color: 'brand' },
];

export const CATEGORY_BY_ID = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
) as Record<string, CategoryDef>;
