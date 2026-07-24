import { normalizeProduct } from './openFoodFacts';

describe('normalizeProduct', () => {
  it('prefers explicit per-serving nutriments', () => {
    const item = normalizeProduct({
      code: '123',
      product_name: 'Greek Yogurt',
      brands: 'Fage, Something Else',
      serving_size: '170 g',
      serving_quantity: 170,
      nutriments: {
        'energy-kcal_serving': 100,
        proteins_serving: 17.3,
        carbohydrates_serving: 6,
        fat_serving: 0.7,
        'energy-kcal_100g': 59,
      },
    });
    expect(item).toMatchObject({
      name: 'Greek Yogurt',
      brand: 'Fage',
      barcode: '123',
      servingUnit: '170 g',
      perServing: { calories: 100, proteinG: 17.3, carbsG: 6, fatG: 0.7 },
    });
  });

  it('scales per-100g values by serving_quantity when serving nutriments are missing', () => {
    const item = normalizeProduct({
      product_name: 'Muesli',
      serving_quantity: 50,
      nutriments: { 'energy-kcal_100g': 400, proteins_100g: 10, carbohydrates_100g: 60, fat_100g: 12 },
    });
    expect(item?.perServing).toEqual({ calories: 200, proteinG: 5, carbsG: 30, fatG: 6 });
    expect(item?.servingUnit).toBe('50 g');
  });

  it('falls back to a 100 g serving when no serving info exists', () => {
    const item = normalizeProduct({
      product_name: 'Rice',
      nutriments: { 'energy-kcal_100g': 130, proteins_100g: 2.7, carbohydrates_100g: 28, fat_100g: 0.3 },
    });
    expect(item?.servingUnit).toBe('100 g');
    expect(item?.perServing.calories).toBe(130);
  });

  it('handles numeric strings from the API', () => {
    const item = normalizeProduct({
      product_name: 'Bar',
      serving_quantity: '40',
      nutriments: { 'energy-kcal_100g': '500', proteins_100g: '20' },
    });
    expect(item?.perServing).toMatchObject({ calories: 200, proteinG: 8 });
  });

  it('rejects products without a name or energy data', () => {
    expect(normalizeProduct({ nutriments: { 'energy-kcal_100g': 100 } })).toBeNull();
    expect(normalizeProduct({ product_name: 'Mystery', nutriments: {} })).toBeNull();
  });
});
