import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

export default function ProgressScreen() {
  return (
    <Screen>
      <ThemedText type="subtitle">Progress</ThemedText>
      <ThemedText themeColor="textSecondary">Coming soon.</ThemedText>
    </Screen>
  );
}
