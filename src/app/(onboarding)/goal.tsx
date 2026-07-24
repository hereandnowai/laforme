import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ChoiceList } from '@/components/ui/choice-list';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { parsePositiveNumber, useOnboarding } from '@/store/onboarding';

const RATE_OPTIONS = [
  { value: '0.25', label: '0.25 kg / week', sublabel: 'Gentle' },
  { value: '0.5', label: '0.5 kg / week', sublabel: 'Steady (recommended)' },
  { value: '0.75', label: '0.75 kg / week', sublabel: 'Ambitious' },
  { value: '1', label: '1 kg / week', sublabel: 'Aggressive' },
];

export default function GoalStep() {
  const draft = useOnboarding();
  const [error, setError] = useState('');
  const needsTarget = draft.goalType === 'lose' || draft.goalType === 'gain';

  const next = () => {
    if (!draft.goalType) return setError('Pick a goal.');
    if (needsTarget) {
      const target = parsePositiveNumber(draft.targetWeightKg);
      if (!target || target < 30 || target > 300) return setError('Target should be 30–300 kg.');
    }
    setError('');
    router.push('/(onboarding)/results');
  };

  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Step 3 of 4
      </ThemedText>
      <ThemedText type="subtitle">Your goal</ThemedText>
      <ChoiceList
        options={[
          { value: 'lose', label: 'Lose weight' },
          { value: 'maintain', label: 'Maintain weight' },
          { value: 'gain', label: 'Gain weight' },
        ]}
        value={draft.goalType}
        onChange={(goalType) => draft.set({ goalType })}
      />
      {needsTarget ? (
        <>
          <TextField
            label="Target weight"
            value={draft.targetWeightKg}
            onChangeText={(targetWeightKg) => draft.set({ targetWeightKg })}
            keyboardType="decimal-pad"
            suffix="kg"
            placeholder="68"
          />
          <View style={{ gap: Spacing.one }}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              Weekly pace
            </ThemedText>
            <ChoiceList
              options={RATE_OPTIONS}
              value={String(draft.weeklyRateKg)}
              onChange={(rate) => draft.set({ weeklyRateKg: Number(rate) })}
            />
          </View>
        </>
      ) : null}
      {error ? <ThemedText type="small" style={{ color: '#D64545' }}>{error}</ThemedText> : null}
      <Button title="Continue" onPress={next} />
      <Button title="Back" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
