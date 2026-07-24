import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { MealSection } from '@/components/meal-section';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { WaterCard } from '@/components/water-card';
import { MEALS, Meal, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { friendlyDate, shiftKey } from '@/lib/dates';
import { useAuth } from '@/store/auth';
import { sumEntries, sumExercise, useDiary } from '@/store/diary';

export default function DiaryScreen() {
  const theme = useTheme();
  const goals = useAuth((s) => s.goals);
  const { date, day, setDate, removeEntry, removeExercise, setWaterMl } = useDiary();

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

      <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <ThemedText type="smallBold">Exercise</ThemedText>
          <ThemedText type="smallBold" themeColor="textSecondary">
            {Math.round(burned)} kcal
          </ThemedText>
        </View>
        {day.exercise.map((entry) => (
          <View key={entry.id} style={[styles.exerciseRow, { borderTopColor: theme.border }]}>
            <View style={styles.fill}>
              <ThemedText numberOfLines={1}>{entry.name}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {entry.minutes} min · {entry.caloriesBurned} kcal
              </ThemedText>
            </View>
            <Pressable hitSlop={8} onPress={() => removeExercise(entry.id)}>
              <Ionicons name="close-circle-outline" size={20} color={theme.textSecondary} />
            </Pressable>
          </View>
        ))}
        <Pressable
          onPress={() => router.push('/exercise/add')}
          style={[styles.exerciseAdd, { borderTopColor: theme.border }]}>
          <Ionicons name="add-circle" size={20} color={theme.primary} />
          <ThemedText type="smallBold" style={{ color: theme.primary }}>
            Log exercise
          </ThemedText>
        </Pressable>
      </ThemedView>

      <WaterCard waterMl={day.waterMl} goalMl={goals?.waterMl ?? 2000} onChange={setWaterMl} />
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
  card: { borderWidth: 1, borderRadius: 16, paddingHorizontal: Spacing.three },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two + 2,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.two + 2,
  },
  exerciseAdd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.two + 2,
  },
  fill: { flex: 1 },
});
