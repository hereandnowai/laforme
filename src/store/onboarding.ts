import { create } from 'zustand';

import { ActivityLevel, GoalType, Sex } from '@/types/models';

/** Draft answers collected across the onboarding steps. All raw strings until validated. */
type OnboardingState = {
  name: string;
  sex: Sex | null;
  birthdate: string;
  heightCm: string;
  weightKg: string;
  activityLevel: ActivityLevel | null;
  goalType: GoalType | null;
  targetWeightKg: string;
  weeklyRateKg: number;
  set: (patch: Partial<Omit<OnboardingState, 'set'>>) => void;
};

export const useOnboarding = create<OnboardingState>((set) => ({
  name: '',
  sex: null,
  birthdate: '',
  heightCm: '',
  weightKg: '',
  activityLevel: null,
  goalType: null,
  targetWeightKg: '',
  weeklyRateKg: 0.5,
  set: (patch) => set(patch),
}));

export function parsePositiveNumber(raw: string): number | null {
  const value = Number(raw.replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function isValidBirthdate(raw: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return false;
  const date = new Date(`${raw}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const age = new Date().getFullYear() - date.getFullYear();
  return age >= 13 && age <= 100;
}
