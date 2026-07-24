import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Meal, MealLabels, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { newId, useDiary } from '@/store/diary';
import { parsePositiveNumber } from '@/store/onboarding';

export default function FoodSearchScreen() {
  const theme = useTheme();
  const { meal } = useLocalSearchParams<{ meal: Meal; date: string }>();
  const addEntry = useDiary((s) => s.addEntry);

  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const kcal = parsePositiveNumber(calories);
    if (!name.trim()) return setError('Give it a name.');
    if (!kcal) return setError('Enter calories.');
    setBusy(true);
    try {
      await addEntry({
        id: newId(),
        meal: meal ?? 'snacks',
        foodName: name.trim(),
        servingQty: 1,
        servingUnit: 'serving',
        calories: kcal,
        proteinG: parsePositiveNumber(protein) ?? 0,
        carbsG: parsePositiveNumber(carbs) ?? 0,
        fatG: parsePositiveNumber(fat) ?? 0,
        source: 'quick',
      });
      router.back();
    } catch {
      setError('Could not save entry.');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ThemedText type="subtitle">Quick add</ThemedText>
      <ThemedText themeColor="textSecondary">
        Adding to {MealLabels[meal ?? 'snacks']}. Food search is coming next.
      </ThemedText>
      <TextField label="Food name" value={name} onChangeText={setName} placeholder="Oatmeal" />
      <TextField
        label="Calories"
        value={calories}
        onChangeText={setCalories}
        keyboardType="decimal-pad"
        suffix="kcal"
        error={error}
      />
      <View style={styles.macroRow}>
        <View style={styles.fill}>
          <TextField
            label="Protein"
            value={protein}
            onChangeText={setProtein}
            keyboardType="decimal-pad"
            suffix="g"
          />
        </View>
        <View style={styles.fill}>
          <TextField
            label="Carbs"
            value={carbs}
            onChangeText={setCarbs}
            keyboardType="decimal-pad"
            suffix="g"
          />
        </View>
        <View style={styles.fill}>
          <TextField
            label="Fat"
            value={fat}
            onChangeText={setFat}
            keyboardType="decimal-pad"
            suffix="g"
          />
        </View>
      </View>
      <Button title="Add to diary" onPress={submit} loading={busy} />
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
      <ThemedText type="small" style={{ color: theme.textSecondary }}>
        Tip: leave macros blank if you only know calories.
      </ThemedText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  macroRow: { flexDirection: 'row', gap: Spacing.two },
  fill: { flex: 1 },
});
