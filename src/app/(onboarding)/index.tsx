import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ChoiceList } from '@/components/ui/choice-list';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/store/auth';
import { isValidBirthdate, useOnboarding } from '@/store/onboarding';

export default function AboutYouStep() {
  const user = useAuth((s) => s.user);
  const draft = useOnboarding();
  const [error, setError] = useState('');

  // Prefill from the signup name once.
  if (!draft.name && user?.displayName) draft.set({ name: user.displayName });

  const next = () => {
    if (!draft.name.trim()) return setError('Enter your name.');
    if (!draft.sex) return setError('Select an option.');
    if (!isValidBirthdate(draft.birthdate))
      return setError('Enter your birthdate as YYYY-MM-DD (age 13–100).');
    setError('');
    router.push('/(onboarding)/body');
  };

  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Step 1 of 4
      </ThemedText>
      <ThemedText type="subtitle">About you</ThemedText>
      <ThemedText themeColor="textSecondary">
        We use this to estimate your daily calorie needs.
      </ThemedText>
      <TextField label="Name" value={draft.name} onChangeText={(name) => draft.set({ name })} />
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Sex (for the BMR formula)
        </ThemedText>
        <ChoiceList
          horizontal
          options={[
            { value: 'female', label: 'Female' },
            { value: 'male', label: 'Male' },
          ]}
          value={draft.sex}
          onChange={(sex) => draft.set({ sex })}
        />
      </View>
      <TextField
        label="Birthdate"
        value={draft.birthdate}
        onChangeText={(birthdate) => draft.set({ birthdate })}
        placeholder="1995-04-12"
        keyboardType="numbers-and-punctuation"
        error={error}
      />
      <Button title="Continue" onPress={next} />
    </Screen>
  );
}
