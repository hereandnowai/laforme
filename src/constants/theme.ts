/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#111417',
    background: '#F7F8FA',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
    border: '#E4E6EA',
    primary: '#1B9C85',
    onPrimary: '#FFFFFF',
    primarySoft: '#DCF2EE',
    danger: '#D64545',
    protein: '#E8663C',
    carbs: '#3F8EFC',
    fat: '#9B5DE5',
    water: '#38BDF8',
    streak: '#F59E0B',
    track: '#E9EBEE',
  },
  dark: {
    text: '#F2F3F5',
    background: '#0C0E10',
    backgroundElement: '#1A1D21',
    backgroundSelected: '#2E3135',
    textSecondary: '#A6ABB3',
    border: '#2A2E33',
    primary: '#2FB89F',
    onPrimary: '#06231D',
    primarySoft: '#123C34',
    danger: '#E06A6A',
    protein: '#EF7E58',
    carbs: '#5EA2FF',
    fat: '#B07DF0',
    water: '#4CC5F5',
    streak: '#FBB03B',
    track: '#24282D',
  },
} as const;

/** Meal ordering + labels used across diary, search, and dashboard. */
export const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'] as const;
export type Meal = (typeof MEALS)[number];
export const MealLabels: Record<Meal, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snacks: 'Snacks',
};

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
