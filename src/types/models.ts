import { Meal } from '@/constants/theme';

export type Sex = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
export type GoalType = 'lose' | 'maintain' | 'gain';

export type UserProfile = {
  name: string;
  sex: Sex;
  /** ISO date, e.g. 1995-04-12 */
  birthdate: string;
  heightCm: number;
  /** Latest known weight; kept in sync when a weight entry is logged. */
  weightKg: number;
  activityLevel: ActivityLevel;
  goalType: GoalType;
  targetWeightKg: number;
  /** kg per week to lose/gain (0 for maintain). */
  weeklyRateKg: number;
};

export type Goals = {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  waterMl: number;
};

export type MacroSet = {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

export type FoodSource = 'off' | 'custom' | 'quick';

/** A loggable food with nutrients normalized per 100g and/or per serving. */
export type FoodItem = {
  id: string;
  name: string;
  brand?: string;
  source: FoodSource;
  barcode?: string;
  /** Nutrients per single serving. */
  perServing: MacroSet;
  servingQty: number;
  servingUnit: string;
};

export type DiaryEntry = {
  id: string;
  meal: Meal;
  foodName: string;
  brand?: string;
  servingQty: number;
  servingUnit: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  source: FoodSource;
  barcode?: string;
};

export type ExerciseEntry = {
  id: string;
  name: string;
  minutes: number;
  caloriesBurned: number;
};

/** Firestore doc at users/{uid}/diary/{YYYY-MM-DD}. */
export type DiaryDay = {
  entries: DiaryEntry[];
  exercise: ExerciseEntry[];
  waterMl: number;
};

export const EMPTY_DIARY_DAY: DiaryDay = { entries: [], exercise: [], waterMl: 0 };

/** Firestore doc at users/{uid}/weights/{YYYY-MM-DD}. */
export type WeightEntry = {
  weightKg: number;
  note?: string;
};

/** Firestore doc at users/{uid}. */
export type UserDoc = {
  profile?: UserProfile;
  goals?: Goals;
};
