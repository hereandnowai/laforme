import { doc, setDoc } from 'firebase/firestore';
import { router } from 'expo-router';
import { useState } from 'react';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { db } from '@/lib/firebase';
import { todayKey } from '@/lib/dates';
import { useAuth } from '@/store/auth';
import { parsePositiveNumber } from '@/store/onboarding';

export default function AddWeightScreen() {
  const { user, profile, goals, saveProfileAndGoals } = useAuth();
  const [weight, setWeight] = useState(profile ? String(profile.weightKg) : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const weightKg = parsePositiveNumber(weight);
    if (!weightKg || weightKg < 30 || weightKg > 300) return setError('Weight should be 30–300 kg.');
    if (!user || !profile || !goals) return;
    setBusy(true);
    try {
      await setDoc(doc(db, 'users', user.uid, 'weights', todayKey()), { weightKg });
      // Keep the profile's current weight in sync so exercise burn stays accurate.
      await saveProfileAndGoals({ ...profile, weightKg }, goals);
      router.back();
    } catch {
      setError('Could not save — try again.');
      setBusy(false);
    }
  };

  return (
    <Screen>
      <ThemedText type="subtitle">Log weight</ThemedText>
      <ThemedText themeColor="textSecondary">
        One entry per day — logging again today overwrites it.
      </ThemedText>
      <TextField
        label="Today's weight"
        value={weight}
        onChangeText={setWeight}
        keyboardType="decimal-pad"
        suffix="kg"
        autoFocus
        error={error}
      />
      <Button title="Save" onPress={save} loading={busy} />
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
