import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';

export default function OnboardingScreen() {
  return (
    <Screen>
      <ThemedText type="subtitle">Welcome</ThemedText>
      <ThemedText themeColor="textSecondary">Onboarding coming in the next phase.</ThemedText>
    </Screen>
  );
}
