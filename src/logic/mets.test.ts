import { caloriesBurned, MET_ACTIVITIES } from './mets';

describe('caloriesBurned', () => {
  it('matches the standard MET formula', () => {
    // 8 MET × 3.5 × 70 kg / 200 = 9.8 kcal/min → 294 kcal in 30 min
    expect(caloriesBurned(8, 70, 30)).toBe(294);
  });

  it('scales linearly with duration and weight', () => {
    expect(caloriesBurned(8, 70, 60)).toBe(2 * caloriesBurned(8, 70, 30));
    expect(caloriesBurned(8, 140, 30)).toBe(2 * caloriesBurned(8, 70, 30));
  });
});

describe('MET_ACTIVITIES', () => {
  it('is a non-empty list of plausible MET values', () => {
    expect(MET_ACTIVITIES.length).toBeGreaterThanOrEqual(30);
    for (const activity of MET_ACTIVITIES) {
      expect(activity.name).toBeTruthy();
      expect(activity.met).toBeGreaterThan(1);
      expect(activity.met).toBeLessThan(20);
    }
  });
});
