import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { ChoiceList } from '@/components/ui/choice-list';
import { TextField } from '@/components/ui/text-field';
import { MEALS, Meal, MealLabels, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { newId, useDiary } from '@/store/diary';
import { recordRecentFood } from '@/store/foods';
import { parsePositiveNumber } from '@/store/onboarding';
import { FoodItem } from '@/types/models';

export default function FoodDetailScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams<{ item: string; meal: Meal; date: string }>();
  const addEntry = useDiary((s) => s.addEntry);
  const item = useMemo<FoodItem | null>(() => {
    try {
      return JSON.parse(params.item ?? '') as FoodItem;
    } catch {
      return null;
    }
  }, [params.item]);

  const [meal, setMeal] = useState<Meal>(params.meal ?? 'snacks');
  const [servings, setServings] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!item) {
    router.back();
    return null;
  }

  const qty = parsePositiveNumber(servings) ?? 0;
  const totals = {
    calories: Math.round(item.perServing.calories * qty),
    proteinG: Math.round(item.perServing.proteinG * qty * 10) / 10,
    carbsG: Math.round(item.perServing.carbsG * qty * 10) / 10,
    fatG: Math.round(item.perServing.fatG * qty * 10) / 10,
  };

  const add = async () => {
    if (!qty) return setError('Enter how many servings.');
    setBusy(true);
    try {
      await addEntry({
        id: newId(),
        meal,
        foodName: item.name,
        brand: item.brand,
        servingQty: qty,
        servingUnit: item.servingUnit,
        ...totals,
        source: item.source,
        barcode: item.barcode,
      });
      recordRecentFood(item).catch(() => {}); // best-effort
      // Pop back to the diary (past detail + search).
      router.dismissAll();
    } catch {
      setError('Could not save entry.');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ThemedText type="subtitle">{item.name}</ThemedText>
      {item.brand ? <ThemedText themeColor="textSecondary">{item.brand}</ThemedText> : null}

      <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
        <ThemedText type="title" style={{ color: theme.primary }}>
          {totals.calories}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          kcal for {qty || '—'} × {item.servingUnit}
        </ThemedText>
        <View style={styles.macroRow}>
          {(
            [
              ['P', totals.proteinG, theme.protein],
              ['C', totals.carbsG, theme.carbs],
              ['F', totals.fatG, theme.fat],
            ] as const
          ).map(([label, grams, color]) => (
            <ThemedText key={label} type="smallBold" style={{ color }}>
              {label} {grams}g
            </ThemedText>
          ))}
        </View>
      </ThemedView>

      <TextField
        label={`Servings (1 = ${item.servingUnit})`}
        value={servings}
        onChangeText={setServings}
        keyboardType="decimal-pad"
        error={error}
      />

      <View style={{ gap: Spacing.one }}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Meal
        </ThemedText>
        <ChoiceList
          horizontal
          options={MEALS.map((m) => ({ value: m, label: MealLabels[m] }))}
          value={meal}
          onChange={setMeal}
        />
      </View>

      <Button title="Add to diary" onPress={add} loading={busy} />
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
  macroRow: { flexDirection: 'row', gap: Spacing.three, marginTop: Spacing.one },
});
