import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

export default function MoreScreen() {
  return (
    <Screen>
      <ThemedText type="subtitle">More</ThemedText>
      <ThemedText themeColor="textSecondary">Coming soon.</ThemedText>
    </Screen>
  );
}
