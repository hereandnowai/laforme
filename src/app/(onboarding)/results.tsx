import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { computeGoals } from '@/logic/goals';
import { useAuth } from '@/store/auth';
import { useOnboarding } from '@/store/onboarding';
import { UserProfile } from '@/types/models';

export default function ResultsStep() {
  const theme = useTheme();
  const draft = useOnboarding();
  const saveProfileAndGoals = useAuth((s) => s.saveProfileAndGoals);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const { profile, goals } = useMemo(() => {
    // Guarded by earlier steps; bail to step 1 if state was lost (e.g. reload).
    if (!draft.sex || !draft.activityLevel || !draft.goalType) return { profile: null, goals: null };
    const weightKg = Number(draft.weightKg.replace(',', '.'));
    const profile: UserProfile = {
      name: draft.name.trim(),
      sex: draft.sex,
      birthdate: draft.birthdate,
      heightCm: Number(draft.heightCm.replace(',', '.')),
      weightKg,
      activityLevel: draft.activityLevel,
      goalType: draft.goalType,
      targetWeightKg:
        draft.goalType === 'maintain' ? weightKg : Number(draft.targetWeightKg.replace(',', '.')),
      weeklyRateKg: draft.goalType === 'maintain' ? 0 : draft.weeklyRateKg,
    };
    return { profile, goals: computeGoals(profile, new Date()) };
  }, [draft]);

  if (!profile || !goals) {
    router.replace('/(onboarding)');
    return null;
  }

  const save = async () => {
    setBusy(true);
    setError('');
    try {
      await saveProfileAndGoals(profile, goals);
      // The root routing gate flips to (tabs) once the profile lands.
    } catch {
      setError('Could not save — check your connection and try again.');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Step 4 of 4
      </ThemedText>
      <ThemedText type="subtitle">Your daily plan</ThemedText>
      <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
        <ThemedText type="title" style={{ color: theme.primary }}>
          {goals.calories.toLocaleString()}
        </ThemedText>
        <ThemedText themeColor="textSecondary">calories / day</ThemedText>
      </ThemedView>
      <View style={styles.macros}>
        {(
          [
            ['Protein', goals.proteinG, theme.protein],
            ['Carbs', goals.carbsG, theme.carbs],
            ['Fat', goals.fatG, theme.fat],
          ] as const
        ).map(([label, grams, color]) => (
          <ThemedView
            key={label}
            type="backgroundElement"
            style={[styles.macroCard, { borderColor: theme.border }]}>
            <ThemedText type="subtitle" style={{ color }}>
              {grams}g
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {label}
            </ThemedText>
          </ThemedView>
        ))}
      </View>
      <ThemedText type="small" themeColor="textSecondary">
        Based on the Mifflin-St Jeor equation and your activity level. You can adjust these anytime
        in More → Goals.
      </ThemedText>
      {error ? <ThemedText type="small" style={{ color: theme.danger }}>{error}</ThemedText> : null}
      <Button title="Start tracking" onPress={save} loading={busy} />
      <Button title="Back" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.one,
  },
  macros: { flexDirection: 'row', gap: Spacing.two },
  macroCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.three,
    alignItems: 'center',
    gap: 2,
  },
});
