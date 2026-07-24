import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/store/auth';

export default function MoreScreen() {
  const { user, signOutUser } = useAuth();

  return (
    <Screen>
      <ThemedText type="subtitle">More</ThemedText>
      <ThemedText themeColor="textSecondary">
        Signed in as {user?.displayName ?? user?.email}
      </ThemedText>
      <Button title="Sign out" variant="danger" onPress={signOutUser} />
    </Screen>
  );
}
