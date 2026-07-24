import {
  ageFromBirthdate,
  bmr,
  calorieGoal,
  computeGoals,
  macroGoals,
  MIN_CALORIES,
  tdee,
} from './goals';
import { UserProfile } from '@/types/models';

describe('ageFromBirthdate', () => {
  const today = new Date('2026-07-24T12:00:00');
  it('counts a birthday that already happened this year', () => {
    expect(ageFromBirthdate('1995-04-12', today)).toBe(31);
  });
  it('does not count a birthday still ahead this year', () => {
    expect(ageFromBirthdate('1995-11-30', today)).toBe(30);
  });
  it('counts a birthday today', () => {
    expect(ageFromBirthdate('2000-07-24', today)).toBe(26);
  });
});

describe('bmr (Mifflin-St Jeor)', () => {
  it('matches the textbook male formula', () => {
    // 10*80 + 6.25*180 - 5*30 + 5 = 1780
    expect(bmr('male', 80, 180, 30)).toBe(1780);
  });
  it('matches the textbook female formula', () => {
    // 10*65 + 6.25*165 - 5*28 - 161 = 1380.25
    expect(bmr('female', 65, 165, 28)).toBeCloseTo(1380.25);
  });
});

describe('tdee', () => {
  it('applies the activity multiplier', () => {
    expect(tdee(1780, 'sedentary')).toBeCloseTo(2136);
    expect(tdee(1780, 'veryActive')).toBeCloseTo(3382);
  });
});

describe('calorieGoal', () => {
  it('subtracts the deficit when losing', () => {
    // 0.5 kg/week -> 7700*0.5/7 = 550/day
    expect(calorieGoal(2500, 'lose', 0.5)).toBe(1950);
  });
  it('adds the surplus when gaining', () => {
    expect(calorieGoal(2500, 'gain', 0.25)).toBe(2500 + 275);
  });
  it('ignores rate when maintaining', () => {
    expect(calorieGoal(2500, 'maintain', 0.5)).toBe(2500);
  });
  it('never goes below the safety floor', () => {
    expect(calorieGoal(1500, 'lose', 1)).toBe(MIN_CALORIES);
  });
});

describe('macroGoals', () => {
  it('splits 30/40/30 across protein, carbs, fat', () => {
    const m = macroGoals(2000);
    expect(m).toEqual({ proteinG: 150, carbsG: 200, fatG: 67 });
    // Sanity: recombined kcal should be within rounding error of the target.
    const kcal = m.proteinG * 4 + m.carbsG * 4 + m.fatG * 9;
    expect(Math.abs(kcal - 2000)).toBeLessThan(10);
  });
});

describe('computeGoals', () => {
  it('produces a full, plausible goal set', () => {
    const profile: UserProfile = {
      name: 'Alex',
      sex: 'male',
      birthdate: '1996-07-24',
      heightCm: 180,
      weightKg: 80,
      activityLevel: 'moderate',
      goalType: 'lose',
      targetWeightKg: 75,
      weeklyRateKg: 0.5,
    };
    const goals = computeGoals(profile, new Date('2026-07-24T12:00:00'));
    // BMR 1780 (age 30) * 1.55 = 2759 - 550 = 2209
    expect(goals.calories).toBe(2209);
    expect(goals.proteinG).toBeGreaterThan(100);
    expect(goals.waterMl).toBe(2000);
  });
});
