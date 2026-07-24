import { ActivityLevel, Goals, Sex, UserProfile } from '@/types/models';

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary (desk job, little exercise)',
  light: 'Lightly active (1–3 workouts/week)',
  moderate: 'Moderately active (3–5 workouts/week)',
  active: 'Active (6–7 workouts/week)',
  veryActive: 'Very active (physical job + training)',
};

/** kcal stored in ~1 kg of body fat. */
const KCAL_PER_KG = 7700;
/** Never recommend below this — aligns with common dietary guidance floors. */
export const MIN_CALORIES = 1200;
export const DEFAULT_WATER_ML = 2000;

export function ageFromBirthdate(birthdateIso: string, today: Date): number {
  const birth = new Date(`${birthdateIso}T00:00:00`);
  let age = today.getFullYear() - birth.getFullYear();
  const hadBirthdayThisYear =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  if (!hadBirthdayThisYear) age -= 1;
  return age;
}

/** Mifflin-St Jeor basal metabolic rate. */
export function bmr(sex: Sex, weightKg: number, heightCm: number, ageYears: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears;
  return sex === 'male' ? base + 5 : base - 161;
}

export function tdee(bmrKcal: number, activity: ActivityLevel): number {
  return bmrKcal * ACTIVITY_MULTIPLIERS[activity];
}

/**
 * Daily calorie target: TDEE adjusted for the weekly weight-change goal.
 * `weeklyRateKg` is a magnitude; `goalType` decides the sign.
 */
export function calorieGoal(
  tdeeKcal: number,
  goalType: UserProfile['goalType'],
  weeklyRateKg: number,
): number {
  const dailyDelta = (KCAL_PER_KG * weeklyRateKg) / 7;
  const sign = goalType === 'lose' ? -1 : goalType === 'gain' ? 1 : 0;
  return Math.max(MIN_CALORIES, Math.round(tdeeKcal + sign * dailyDelta));
}

/** Default macro split: 30% protein / 40% carbs / 30% fat. */
export function macroGoals(calories: number): Pick<Goals, 'proteinG' | 'carbsG' | 'fatG'> {
  return {
    proteinG: Math.round((calories * 0.3) / 4),
    carbsG: Math.round((calories * 0.4) / 4),
    fatG: Math.round((calories * 0.3) / 9),
  };
}

export function computeGoals(profile: UserProfile, today: Date): Goals {
  const age = ageFromBirthdate(profile.birthdate, today);
  const basal = bmr(profile.sex, profile.weightKg, profile.heightCm, age);
  const maintenance = tdee(basal, profile.activityLevel);
  const calories = calorieGoal(maintenance, profile.goalType, profile.weeklyRateKg);
  return { calories, ...macroGoals(calories), waterMl: DEFAULT_WATER_ML };
}
