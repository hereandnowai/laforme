import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

export default function DashboardScreen() {
  return (
    <Screen>
      <ThemedText type="subtitle">Dashboard</ThemedText>
      <ThemedText themeColor="textSecondary">Coming soon.</ThemedText>
    </Screen>
  );
}
