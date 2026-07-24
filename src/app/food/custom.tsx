import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Meal, Spacing } from '@/constants/theme';
import { saveCustomFood } from '@/store/foods';
import { parsePositiveNumber } from '@/store/onboarding';
import { FoodItem } from '@/types/models';

export default function CustomFoodScreen() {
  const { meal, date } = useLocalSearchParams<{ meal: Meal; date: string }>();

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [servingUnit, setServingUnit] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const kcal = parsePositiveNumber(calories);
    if (!name.trim()) return setError('Give it a name.');
    if (!kcal) return setError('Enter calories per serving.');
    setBusy(true);
    const item: FoodItem = {
      id: `custom-${Date.now().toString(36)}`,
      name: name.trim(),
      brand: brand.trim() || undefined,
      source: 'custom',
      perServing: {
        calories: kcal,
        proteinG: parsePositiveNumber(protein) ?? 0,
        carbsG: parsePositiveNumber(carbs) ?? 0,
        fatG: parsePositiveNumber(fat) ?? 0,
      },
      servingQty: 1,
      servingUnit: servingUnit.trim() || 'serving',
    };
    try {
      await saveCustomFood(item);
      // Straight to the serving picker so it can be logged immediately.
      router.replace({
        pathname: '/food/detail',
        params: { item: JSON.stringify(item), meal, date },
      });
    } catch {
      setError('Could not save food.');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ThemedText type="subtitle">Create food</ThemedText>
      <ThemedText themeColor="textSecondary">
        Saved to My Foods so you can log it again anytime.
      </ThemedText>
      <TextField label="Name" value={name} onChangeText={setName} placeholder="Mom's lasagna" />
      <TextField label="Brand (optional)" value={brand} onChangeText={setBrand} />
      <TextField
        label="Serving description"
        value={servingUnit}
        onChangeText={setServingUnit}
        placeholder="1 slice (150 g)"
      />
      <TextField
        label="Calories per serving"
        value={calories}
        onChangeText={setCalories}
        keyboardType="decimal-pad"
        suffix="kcal"
        error={error}
      />
      <View style={styles.macroRow}>
        <View style={styles.fill}>
          <TextField label="Protein" value={protein} onChangeText={setProtein} keyboardType="decimal-pad" suffix="g" />
        </View>
        <View style={styles.fill}>
          <TextField label="Carbs" value={carbs} onChangeText={setCarbs} keyboardType="decimal-pad" suffix="g" />
        </View>
        <View style={styles.fill}>
          <TextField label="Fat" value={fat} onChangeText={setFat} keyboardType="decimal-pad" suffix="g" />
        </View>
      </View>
      <Button title="Save food" onPress={submit} loading={busy} />
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  macroRow: { flexDirection: 'row', gap: Spacing.two },
  fill: { flex: 1 },
});
