import accentChair from '../assets/images/product_accent_chair_1796879381017.jpg';
import coffeeTable from '../assets/images/product_coffee_table_1796879379518.jpg';
import diningTable from '../assets/images/product_dining_table_1796875630758.jpg';
import heroShowroom from '../assets/images/hero_furniture_showroom_1796875630827.jpg';
import kitchenCabinet from '../assets/images/product_kitchen_cabinet_1796879380108.jpg';
import officeChair from '../assets/images/product_office_chair_1796875630359.jpg';
import sofaSet from '../assets/images/product_sofa_set_1796875630104.jpg';
import studyTable from '../assets/images/product_study_table_1796879378787.jpg';
import tvUnit from '../assets/images/product_tv_unit_1796879379141.jpg';
import wardrobe from '../assets/images/product_wardrobe_1796875631581.jpg';
import woodenBed from '../assets/images/product_wooden_bed_1796875630929.jpg';

export const ASSET_IMAGES = {
  heroShowroom,
  woodenBed,
  sofaSet,
  diningTable,
  wardrobe,
  officeChair,
  tvUnit,
  studyTable,
  kitchenCabinet,
  coffeeTable,
  accentChair,
} as const;

export const STUDIO_IMAGE_OPTIONS: { label: string; url: string }[] = [
  { label: 'Malabar Teak Bed Photo', url: woodenBed },
  { label: 'Oslo Bouclé Sofa Photo', url: sofaSet },
  { label: 'Walnut Dining Table Photo', url: diningTable },
  { label: 'Cane & Brass Wardrobe Photo', url: wardrobe },
  { label: 'Executive Office Chair Photo', url: officeChair },
  { label: 'Fluted Media TV Unit Photo', url: tvUnit },
  { label: 'Architect Study Desk Photo', url: studyTable },
  { label: 'Pantry Kitchen Cabinet Photo', url: kitchenCabinet },
  { label: 'Travertine Coffee Table Photo', url: coffeeTable },
  { label: 'Velvet Accent Chair Photo', url: accentChair },
];

const LEGACY_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/hero_furniture_showroom_1796875630827.jpg': heroShowroom,
  '/src/assets/images/product_wooden_bed_1796875630929.jpg': woodenBed,
  '/src/assets/images/product_sofa_set_1796875630104.jpg': sofaSet,
  '/src/assets/images/product_dining_table_1796875630758.jpg': diningTable,
  '/src/assets/images/product_wardrobe_1796875631581.jpg': wardrobe,
  '/src/assets/images/product_office_chair_1796875630359.jpg': officeChair,
  '/src/assets/images/product_tv_unit_1796879379141.jpg': tvUnit,
  '/src/assets/images/product_study_table_1796879378787.jpg': studyTable,
  '/src/assets/images/product_kitchen_cabinet_1796879380108.jpg': kitchenCabinet,
  '/src/assets/images/product_coffee_table_1796879379518.jpg': coffeeTable,
  '/src/assets/images/product_accent_chair_1796879381017.jpg': accentChair,
};

export function normalizeAssetUrl(url?: string): string | undefined {
  if (!url) return undefined;
  return LEGACY_ASSET_MAP[url] ?? url;
}

export function getProductImageList(product: { images?: string[]; imageUrl?: string }): string[] {
  const rawList =
    product.images && product.images.length > 0
      ? product.images
      : product.imageUrl
      ? [product.imageUrl]
      : [];
  const normalized = rawList
    .map((u) => normalizeAssetUrl(u))
    .filter((u): u is string => Boolean(u));
  return Array.from(new Set(normalized));
}
