import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { MIN_CALORIES } from '@/logic/goals';
import { useAuth } from '@/store/auth';
import { parsePositiveNumber } from '@/store/onboarding';

export default function EditGoalsScreen() {
  const { goals, saveGoals } = useAuth();
  const [calories, setCalories] = useState(String(goals?.calories ?? ''));
  const [protein, setProtein] = useState(String(goals?.proteinG ?? ''));
  const [carbs, setCarbs] = useState(String(goals?.carbsG ?? ''));
  const [fat, setFat] = useState(String(goals?.fatG ?? ''));
  const [water, setWater] = useState(String(goals?.waterMl ?? ''));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const kcal = parsePositiveNumber(calories);
    const p = parsePositiveNumber(protein);
    const c = parsePositiveNumber(carbs);
    const f = parsePositiveNumber(fat);
    const w = parsePositiveNumber(water);
    if (!kcal || kcal < MIN_CALORIES) return setError(`Calories should be at least ${MIN_CALORIES}.`);
    if (!p || !c || !f || !w) return setError('Fill in every field.');
    setBusy(true);
    try {
      await saveGoals({
        calories: Math.round(kcal),
        proteinG: Math.round(p),
        carbsG: Math.round(c),
        fatG: Math.round(f),
        waterMl: Math.round(w),
      });
      router.back();
    } catch {
      setError('Could not save — try again.');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ThemedText type="subtitle">Edit goals</ThemedText>
      <TextField
        label="Daily calories"
        value={calories}
        onChangeText={setCalories}
        keyboardType="number-pad"
        suffix="kcal"
      />
      <View style={styles.macroRow}>
        <View style={styles.fill}>
          <TextField label="Protein" value={protein} onChangeText={setProtein} keyboardType="number-pad" suffix="g" />
        </View>
        <View style={styles.fill}>
          <TextField label="Carbs" value={carbs} onChangeText={setCarbs} keyboardType="number-pad" suffix="g" />
        </View>
        <View style={styles.fill}>
          <TextField label="Fat" value={fat} onChangeText={setFat} keyboardType="number-pad" suffix="g" />
        </View>
      </View>
      <TextField
        label="Water goal"
        value={water}
        onChangeText={setWater}
        keyboardType="number-pad"
        suffix="ml"
        error={error}
      />
      <Button title="Save goals" onPress={save} loading={busy} />
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  macroRow: { flexDirection: 'row', gap: Spacing.two },
  fill: { flex: 1 },
});
