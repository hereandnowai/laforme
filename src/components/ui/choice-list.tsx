import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ChoiceOption<T extends string> = {
  value: T;
  label: string;
  sublabel?: string;
};

type ChoiceListProps<T extends string> = {
  options: ChoiceOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  /** Lay options out in a row (good for 2–3 short options). */
  horizontal?: boolean;
};

export function ChoiceList<T extends string>({
  options,
  value,
  onChange,
  horizontal,
}: ChoiceListProps<T>) {
  const theme = useTheme();

  return (
    <View style={[styles.list, horizontal && styles.row]}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[
              styles.option,
              horizontal && styles.fill,
              {
                backgroundColor: selected ? theme.primarySoft : theme.backgroundElement,
                borderColor: selected ? theme.primary : theme.border,
              },
            ]}>
            <ThemedText
              type="smallBold"
              style={selected ? { color: theme.primary } : undefined}>
              {option.label}
            </ThemedText>
            {option.sublabel ? (
              <ThemedText type="small" themeColor="textSecondary">
                {option.sublabel}
              </ThemedText>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.two },
  row: { flexDirection: 'row' },
  fill: { flex: 1, alignItems: 'center' },
  option: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: Spacing.three,
    gap: 2,
  },
});
