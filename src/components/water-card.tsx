import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const GLASS_ML = 250;

type WaterCardProps = {
  waterMl: number;
  goalMl: number;
  onChange: (ml: number) => void;
};

export function WaterCard({ waterMl, goalMl, onChange }: WaterCardProps) {
  const theme = useTheme();
  const glasses = Math.round(waterMl / GLASS_ML);
  const goalGlasses = Math.max(1, Math.round(goalMl / GLASS_ML));

  return (
    <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
      <View style={styles.header}>
        <ThemedText type="smallBold">Water</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {(waterMl / 1000).toFixed(2).replace(/\.?0+$/, '')} / {(goalMl / 1000).toFixed(1)} L
        </ThemedText>
      </View>
      <View style={styles.row}>
        <Pressable hitSlop={8} onPress={() => onChange(waterMl - GLASS_ML)}>
          <Ionicons name="remove-circle-outline" size={28} color={theme.textSecondary} />
        </Pressable>
        <View style={styles.glasses}>
          {Array.from({ length: goalGlasses }, (_, i) => (
            <Ionicons
              key={i}
              name={i < glasses ? 'water' : 'water-outline'}
              size={22}
              color={i < glasses ? theme.water : theme.textSecondary}
            />
          ))}
        </View>
        <Pressable hitSlop={8} onPress={() => onChange(waterMl + GLASS_ML)}>
          <Ionicons name="add-circle" size={28} color={theme.water} />
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  glasses: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 4,
  },
});
