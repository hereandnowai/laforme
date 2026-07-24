import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Meal, MealLabels, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { DiaryEntry } from '@/types/models';

type MealSectionProps = {
  meal: Meal;
  entries: DiaryEntry[];
  onAddFood: (meal: Meal) => void;
  onRemoveEntry: (id: string) => void;
};

export function MealSection({ meal, entries, onAddFood, onRemoveEntry }: MealSectionProps) {
  const theme = useTheme();
  const kcal = Math.round(entries.reduce((sum, e) => sum + e.calories, 0));

  return (
    <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
      <View style={styles.header}>
        <ThemedText type="smallBold">{MealLabels[meal]}</ThemedText>
        <ThemedText type="smallBold" themeColor="textSecondary">
          {kcal} kcal
        </ThemedText>
      </View>
      {entries.map((entry) => (
        <View key={entry.id} style={[styles.row, { borderTopColor: theme.border }]}>
          <View style={styles.rowText}>
            <ThemedText numberOfLines={1}>{entry.foodName}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
              {entry.brand ? `${entry.brand} · ` : ''}
              {entry.servingQty} {entry.servingUnit} · {Math.round(entry.calories)} kcal
            </ThemedText>
          </View>
          <Pressable hitSlop={8} onPress={() => onRemoveEntry(entry.id)}>
            <Ionicons name="close-circle-outline" size={20} color={theme.textSecondary} />
          </Pressable>
        </View>
      ))}
      <Pressable
        onPress={() => onAddFood(meal)}
        style={[styles.addRow, { borderTopColor: theme.border }]}>
        <Ionicons name="add-circle" size={20} color={theme.primary} />
        <ThemedText type="smallBold" style={{ color: theme.primary }}>
          Add food
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, paddingHorizontal: Spacing.three },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two + 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.two + 2,
  },
  rowText: { flex: 1, gap: 1 },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: Spacing.two + 2,
  },
});
