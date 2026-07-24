import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { MealSection } from '@/components/meal-section';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { MEALS, Meal, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { friendlyDate, shiftKey } from '@/lib/dates';
import { useAuth } from '@/store/auth';
import { sumEntries, sumExercise, useDiary } from '@/store/diary';

export default function DiaryScreen() {
  const theme = useTheme();
  const goals = useAuth((s) => s.goals);
  const { date, day, setDate, removeEntry } = useDiary();

  const eaten = sumEntries(day.entries);
  const burned = sumExercise(day.exercise);
  const remaining = (goals?.calories ?? 0) - eaten.calories + burned;

  const addFood = (meal: Meal) => {
    router.push({ pathname: '/food/search', params: { meal, date } });
  };

  return (
    <Screen>
      <View style={styles.dateNav}>
        <Pressable hitSlop={12} onPress={() => setDate(shiftKey(date, -1))}>
          <Ionicons name="chevron-back" size={24} color={theme.primary} />
        </Pressable>
        <ThemedText type="smallBold">{friendlyDate(date)}</ThemedText>
        <Pressable hitSlop={12} onPress={() => setDate(shiftKey(date, 1))}>
          <Ionicons name="chevron-forward" size={24} color={theme.primary} />
        </Pressable>
      </View>

      <View style={[styles.summary, { backgroundColor: theme.primarySoft }]}>
        <SummaryCell label="Goal" value={goals?.calories ?? 0} />
        <ThemedText themeColor="textSecondary">−</ThemedText>
        <SummaryCell label="Food" value={Math.round(eaten.calories)} />
        <ThemedText themeColor="textSecondary">+</ThemedText>
        <SummaryCell label="Exercise" value={Math.round(burned)} />
        <ThemedText themeColor="textSecondary">=</ThemedText>
        <SummaryCell label="Remaining" value={Math.round(remaining)} highlight />
      </View>

      {MEALS.map((meal) => (
        <MealSection
          key={meal}
          meal={meal}
          entries={day.entries.filter((e) => e.meal === meal)}
          onAddFood={addFood}
          onRemoveEntry={removeEntry}
        />
      ))}
    </Screen>
  );
}

function SummaryCell({
  label,
  value,
  highlight,
}: {
  label: string;
  value: number;
  highlight?: boolean;
}) {
  const theme = useTheme();
  return (
    <View style={styles.cell}>
      <ThemedText type="smallBold" style={highlight ? { color: theme.primary } : undefined}>
        {value.toLocaleString()}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  dateNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.two,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.three,
  },
  cell: { alignItems: 'center', gap: 1 },
});
