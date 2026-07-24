import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Switch, View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  applyReminderSettings,
  loadReminderSettings,
  ReminderSettings,
} from '@/lib/reminders';
import { useAuth } from '@/store/auth';

export default function MoreScreen() {
  const theme = useTheme();
  const { user, profile, goals, signOutUser } = useAuth();
  const [reminders, setReminders] = useState<ReminderSettings>({ meals: false, weighIn: false });

  useEffect(() => {
    loadReminderSettings().then(setReminders);
  }, []);

  const toggle = async (patch: Partial<ReminderSettings>) => {
    const applied = await applyReminderSettings({ ...reminders, ...patch });
    setReminders(applied);
  };

  return (
    <Screen>
      <ThemedText type="subtitle">More</ThemedText>

      <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
        <ThemedText type="smallBold">{profile?.name ?? user?.displayName}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {user?.email}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {profile
            ? `${profile.heightCm} cm · ${profile.weightKg} kg · goal ${profile.targetWeightKg} kg`
            : ''}
        </ThemedText>
      </ThemedView>

      <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
        <View style={styles.row}>
          <View>
            <ThemedText type="smallBold">Daily goals</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {goals
                ? `${goals.calories.toLocaleString()} kcal · P ${goals.proteinG} / C ${goals.carbsG} / F ${goals.fatG} g`
                : ''}
            </ThemedText>
          </View>
          <Button title="Edit" variant="secondary" onPress={() => router.push('/settings/goals')} />
        </View>
      </ThemedView>

      <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
        <ThemedText type="smallBold">Reminders</ThemedText>
        <View style={styles.row}>
          <ThemedText>Meal reminders (8:00, 13:00, 19:30)</ThemedText>
          <Switch
            value={reminders.meals}
            onValueChange={(meals) => toggle({ meals })}
            trackColor={{ true: theme.primary }}
          />
        </View>
        <View style={styles.row}>
          <ThemedText>Morning weigh-in (9:00)</ThemedText>
          <Switch
            value={reminders.weighIn}
            onValueChange={(weighIn) => toggle({ weighIn })}
            trackColor={{ true: theme.primary }}
          />
        </View>
        {Platform.OS === 'android' ? (
          <View style={styles.note}>
            <Ionicons name="information-circle-outline" size={16} color={theme.textSecondary} />
            <ThemedText type="small" themeColor="textSecondary" style={styles.noteText}>
              On Android, notifications need a development build — they don’t fire inside Expo Go.
            </ThemedText>
          </View>
        ) : null}
      </ThemedView>

      <Button title="Sign out" variant="danger" onPress={signOutUser} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  note: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  noteText: { flex: 1 },
});
