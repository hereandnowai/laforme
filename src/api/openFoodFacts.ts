import { FoodItem } from '@/types/models';

const BASE = 'https://world.openfoodfacts.org';
// Open Food Facts asks API users to identify themselves.
const HEADERS = { 'User-Agent': 'LaForme/1.0 (personal fitness app)' };
const FIELDS =
  'code,product_name,brands,serving_quantity,serving_size,nutriments';

/** Raw shape of the OFF product fields we consume. */
export type OffProduct = {
  code?: string;
  product_name?: string;
  brands?: string;
  serving_quantity?: number | string;
  serving_size?: string;
  nutriments?: Record<string, number | string | undefined>;
};

function num(value: number | string | undefined): number | null {
  const parsed = typeof value === 'string' ? Number(value) : value;
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : null;
}

/**
 * Normalize an OFF product to a per-serving FoodItem.
 * Prefers explicit per-serving nutriments; falls back to per-100g scaled by
 * serving_quantity; last resort treats 100 g as one serving.
 */
export function normalizeProduct(product: OffProduct): FoodItem | null {
  const name = product.product_name?.trim();
  const n = product.nutriments ?? {};
  if (!name) return null;

  const per100 = {
    calories: num(n['energy-kcal_100g']),
    proteinG: num(n['proteins_100g']),
    carbsG: num(n['carbohydrates_100g']),
    fatG: num(n['fat_100g']),
  };
  const perServing = {
    calories: num(n['energy-kcal_serving']),
    proteinG: num(n['proteins_serving']),
    carbsG: num(n['carbohydrates_serving']),
    fatG: num(n['fat_serving']),
  };

  const servingQty = num(product.serving_quantity);
  let macros: { calories: number; proteinG: number; carbsG: number; fatG: number };
  let servingUnit: string;

  if (perServing.calories != null) {
    macros = {
      calories: perServing.calories,
      proteinG: perServing.proteinG ?? 0,
      carbsG: perServing.carbsG ?? 0,
      fatG: perServing.fatG ?? 0,
    };
    servingUnit = product.serving_size?.trim() || (servingQty ? `${servingQty} g` : 'serving');
  } else if (per100.calories != null && servingQty) {
    const scale = servingQty / 100;
    macros = {
      calories: per100.calories * scale,
      proteinG: (per100.proteinG ?? 0) * scale,
      carbsG: (per100.carbsG ?? 0) * scale,
      fatG: (per100.fatG ?? 0) * scale,
    };
    servingUnit = product.serving_size?.trim() || `${servingQty} g`;
  } else if (per100.calories != null) {
    macros = {
      calories: per100.calories,
      proteinG: per100.proteinG ?? 0,
      carbsG: per100.carbsG ?? 0,
      fatG: per100.fatG ?? 0,
    };
    servingUnit = '100 g';
  } else {
    return null; // No usable energy data.
  }

  const round1 = (x: number) => Math.round(x * 10) / 10;
  return {
    id: product.code ?? `off-${name}`,
    name,
    brand: product.brands?.split(',')[0]?.trim() || undefined,
    source: 'off',
    barcode: product.code,
    perServing: {
      calories: Math.round(macros.calories),
      proteinG: round1(macros.proteinG),
      carbsG: round1(macros.carbsG),
      fatG: round1(macros.fatG),
    },
    servingQty: 1,
    servingUnit,
  };
}

export async function searchFoods(query: string, signal?: AbortSignal): Promise<FoodItem[]> {
  const url =
    `${BASE}/cgi/search.pl?action=process&search_simple=1&json=1&page_size=25` +
    `&search_terms=${encodeURIComponent(query)}&fields=${FIELDS}`;
  const res = await fetch(url, { headers: HEADERS, signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const data = (await res.json()) as { products?: OffProduct[] };
  return (data.products ?? [])
    .map(normalizeProduct)
    .filter((item): item is FoodItem => item !== null);
}

export async function getProductByBarcode(barcode: string): Promise<FoodItem | null> {
  const res = await fetch(`${BASE}/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${FIELDS}`, {
    headers: HEADERS,
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Lookup failed (${res.status})`);
  const data = (await res.json()) as { status?: number; product?: OffProduct };
  if (!data.product) return null;
  return normalizeProduct(data.product);
}
