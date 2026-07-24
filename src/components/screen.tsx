import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ScreenProps = PropsWithChildren<{
  /** Use a ScrollView (default) or a plain View for screens that manage their own lists. */
  scroll?: boolean;
}>;

/** Standard screen wrapper: safe-area aware, themed background, centered max-width content. */
export function Screen({ children, scroll = true }: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const containerStyle = [styles.container, { backgroundColor: theme.background }];
  const contentStyle = [
    styles.content,
    { paddingTop: insets.top + Spacing.three, paddingBottom: Spacing.six },
  ];

  if (!scroll) {
    return (
      <View style={containerStyle}>
        <View style={[contentStyle, styles.fill]}>{children}</View>
      </View>
    );
  }

  return (
    <ScrollView style={containerStyle} contentContainerStyle={contentStyle}>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  fill: { flex: 1 },
  content: {
    paddingHorizontal: Spacing.three,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    gap: Spacing.three,
  },
});
