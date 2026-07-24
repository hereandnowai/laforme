import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ChoiceList } from '@/components/ui/choice-list';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { ACTIVITY_LABELS } from '@/logic/goals';
import { parsePositiveNumber, useOnboarding } from '@/store/onboarding';
import { ActivityLevel } from '@/types/models';

const ACTIVITY_OPTIONS = (Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((value) => ({
  value,
  label: ACTIVITY_LABELS[value],
}));

export default function BodyStep() {
  const draft = useOnboarding();
  const [error, setError] = useState('');

  const next = () => {
    const height = parsePositiveNumber(draft.heightCm);
    const weight = parsePositiveNumber(draft.weightKg);
    if (!height || height < 100 || height > 250) return setError('Height should be 100–250 cm.');
    if (!weight || weight < 30 || weight > 300) return setError('Weight should be 30–300 kg.');
    if (!draft.activityLevel) return setError('Select your activity level.');
    setError('');
    router.push('/(onboarding)/goal');
  };

  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Step 2 of 4
      </ThemedText>
      <ThemedText type="subtitle">Your body</ThemedText>
      <TextField
        label="Height"
        value={draft.heightCm}
        onChangeText={(heightCm) => draft.set({ heightCm })}
        keyboardType="decimal-pad"
        suffix="cm"
        placeholder="175"
      />
      <TextField
        label="Current weight"
        value={draft.weightKg}
        onChangeText={(weightKg) => draft.set({ weightKg })}
        keyboardType="decimal-pad"
        suffix="kg"
        placeholder="72"
      />
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Activity level
        </ThemedText>
        <ChoiceList
          options={ACTIVITY_OPTIONS}
          value={draft.activityLevel}
          onChange={(activityLevel) => draft.set({ activityLevel })}
        />
      </View>
      {error ? <ThemedText type="small" style={{ color: '#D64545' }}>{error}</ThemedText> : null}
      <Button title="Continue" onPress={next} />
      <Button title="Back" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
