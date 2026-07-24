import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { CalorieRing } from '@/components/calorie-ring';
import { MacroBar } from '@/components/macro-bar';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { WaterCard } from '@/components/water-card';
import { Spacing } from '@/constants/theme';
import { useDay } from '@/hooks/use-day';
import { useStreak } from '@/hooks/use-diary-history';
import { useTheme } from '@/hooks/use-theme';
import { todayKey } from '@/lib/dates';
import { useAuth } from '@/store/auth';
import { sumEntries, sumExercise } from '@/store/diary';

export default function DashboardScreen() {
  const theme = useTheme();
  const { profile, goals } = useAuth();
  const today = todayKey();
  const { day, setWaterMl } = useDay(today);
  const streak = useStreak();

  const eaten = sumEntries(day.entries);
  const burned = sumExercise(day.exercise);
  const calorieGoal = goals?.calories ?? 0;
  const budget = calorieGoal + burned;
  const remaining = budget - eaten.calories;

  return (
    <Screen>
      <View style={styles.headerRow}>
        <View>
          <ThemedText type="subtitle">Hi {profile?.name?.split(' ')[0] ?? 'there'}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Let’s make today count.
          </ThemedText>
        </View>
        <View style={[styles.streakPill, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <Ionicons name="flame" size={18} color={theme.streak} />
          <ThemedText type="smallBold">{streak}</ThemedText>
        </View>
      </View>

      <ThemedView type="backgroundElement" style={[styles.ringCard, { borderColor: theme.border }]}>
        <CalorieRing progress={budget > 0 ? eaten.calories / budget : 0} remaining={remaining} />
        <View style={styles.ringStats}>
          <RingStat label="Goal" value={calorieGoal} />
          <RingStat label="Food" value={Math.round(eaten.calories)} />
          <RingStat label="Exercise" value={Math.round(burned)} />
        </View>
      </ThemedView>

      <ThemedView type="backgroundElement" style={[styles.macroCard, { borderColor: theme.border }]}>
        <MacroBar label="Protein" eatenG={eaten.proteinG} goalG={goals?.proteinG ?? 0} color={theme.protein} />
        <MacroBar label="Carbs" eatenG={eaten.carbsG} goalG={goals?.carbsG ?? 0} color={theme.carbs} />
        <MacroBar label="Fat" eatenG={eaten.fatG} goalG={goals?.fatG ?? 0} color={theme.fat} />
      </ThemedView>

      <WaterCard waterMl={day.waterMl} goalMl={goals?.waterMl ?? 2000} onChange={setWaterMl} />

      <Button
        title="Log food"
        onPress={() =>
          router.push({ pathname: '/food/search', params: { meal: 'snacks', date: today } })
        }
      />
    </Screen>
  );
}

function RingStat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.stat}>
      <ThemedText type="smallBold">{value.toLocaleString()}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  ringCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
  },
  ringStats: { flexDirection: 'row', gap: Spacing.five },
  stat: { alignItems: 'center', gap: 1 },
  macroCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
  },
});
