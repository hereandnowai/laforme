import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { caloriesBurned, MET_ACTIVITIES, MetActivity } from '@/logic/mets';
import { useAuth } from '@/store/auth';
import { newId, useDiary } from '@/store/diary';
import { parsePositiveNumber } from '@/store/onboarding';

export default function AddExerciseScreen() {
  const theme = useTheme();
  const weightKg = useAuth((s) => s.profile?.weightKg ?? 70);
  const addExercise = useDiary((s) => s.addExercise);

  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState<MetActivity | null>(null);
  const [minutes, setMinutes] = useState('30');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const activities = useMemo(() => {
    const needle = filter.trim().toLowerCase();
    return needle
      ? MET_ACTIVITIES.filter((a) => a.name.toLowerCase().includes(needle))
      : MET_ACTIVITIES;
  }, [filter]);

  const mins = parsePositiveNumber(minutes) ?? 0;
  const kcal = selected && mins ? caloriesBurned(selected.met, weightKg, mins) : 0;

  const save = async () => {
    if (!selected) return setError('Pick an activity.');
    if (!mins) return setError('Enter the duration.');
    setBusy(true);
    try {
      await addExercise({
        id: newId(),
        name: selected.name,
        minutes: mins,
        caloriesBurned: kcal,
      });
      router.back();
    } catch {
      setError('Could not save exercise.');
      setBusy(false);
    }
  };

  return (
    <Screen scroll={false}>
      <ThemedText type="subtitle">Log exercise</ThemedText>
      <TextField
        value={filter}
        onChangeText={setFilter}
        placeholder="Search activities…"
        autoCorrect={false}
      />
      <FlatList
        data={activities}
        keyExtractor={(item) => item.name}
        style={styles.fill}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          const active = selected?.name === item.name;
          return (
            <Pressable
              onPress={() => setSelected(item)}
              style={[
                styles.row,
                {
                  backgroundColor: active ? theme.primarySoft : theme.backgroundElement,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}>
              <ThemedText style={active ? { color: theme.primary } : undefined}>
                {item.name}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {caloriesBurned(item.met, weightKg, 30)} kcal / 30 min
              </ThemedText>
            </Pressable>
          );
        }}
      />
      <View style={styles.footer}>
        <View style={styles.fill}>
          <TextField
            value={minutes}
            onChangeText={setMinutes}
            keyboardType="number-pad"
            suffix="min"
            error={error}
          />
        </View>
        <Button
          title={kcal ? `Log ${kcal} kcal` : 'Log'}
          onPress={save}
          loading={busy}
          style={styles.fill}
        />
      </View>
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { gap: Spacing.two, paddingBottom: Spacing.two },
  row: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footer: { flexDirection: 'row', gap: Spacing.two, alignItems: 'flex-start' },
});
