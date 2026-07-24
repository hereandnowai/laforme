import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type MacroBarProps = {
  label: string;
  eatenG: number;
  goalG: number;
  color: string;
};

export function MacroBar({ label, eatenG, goalG, color }: MacroBarProps) {
  const theme = useTheme();
  const fraction = goalG > 0 ? Math.min(eatenG / goalG, 1) : 0;

  return (
    <View style={styles.wrap}>
      <View style={styles.labels}>
        <ThemedText type="small" themeColor="textSecondary">
          {label}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {Math.round(eatenG)} / {goalG} g
        </ThemedText>
      </View>
      <View style={[styles.track, { backgroundColor: theme.track }]}>
        <View
          style={[styles.fill, { backgroundColor: color, width: `${fraction * 100}%` }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.one, flex: 1 },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});
