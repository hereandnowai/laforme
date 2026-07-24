import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { BarChart, LineChart } from 'react-native-gifted-charts';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useDiaryHistory, useStreak } from '@/hooks/use-diary-history';
import { useTheme } from '@/hooks/use-theme';
import { useWeights } from '@/hooks/use-weights';
import { friendlyDate, lastNDays } from '@/lib/dates';
import { useAuth } from '@/store/auth';

export default function ProgressScreen() {
  const theme = useTheme();
  const { profile, goals } = useAuth();
  const weights = useWeights();
  const { loggedDays, caloriesByDay } = useDiaryHistory();
  const streak = useStreak();
  const { width } = useWindowDimensions();
  // Inner width available to charts: screen padding + card padding on both sides.
  const chartWidth = Math.min(width, MaxContentWidth) - Spacing.three * 4 - 30;

  const weightData = weights.map((point, i) => ({
    value: point.weightKg,
    label:
      weights.length <= 7 || i % Math.ceil(weights.length / 5) === 0
        ? point.date.slice(5).replace('-', '/')
        : '',
  }));
  const minWeight = Math.min(...weights.map((p) => p.weightKg), profile?.targetWeightKg ?? Infinity);

  const calorieDays = lastNDays(14);
  const calorieData = calorieDays.map((key, i) => ({
    value: Math.round(caloriesByDay.get(key) ?? 0),
    frontColor:
      (caloriesByDay.get(key) ?? 0) > (goals?.calories ?? Infinity) ? theme.danger : theme.primary,
    label: i % 3 === 0 ? key.slice(8) : '',
  }));

  const grid = lastNDays(28);

  return (
    <Screen>
      <ThemedText type="subtitle">Progress</ThemedText>

      <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <ThemedText type="smallBold">Weight</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {profile ? `${profile.weightKg} kg now · goal ${profile.targetWeightKg} kg` : ''}
          </ThemedText>
        </View>
        {weights.length >= 2 ? (
          <LineChart
            data={weightData}
            width={chartWidth}
            height={160}
            color={theme.primary}
            thickness={2.5}
            dataPointsColor={theme.primary}
            yAxisOffset={Math.max(0, Math.floor(minWeight - 2))}
            yAxisTextStyle={{ color: theme.textSecondary, fontSize: 10 }}
            xAxisLabelTextStyle={{ color: theme.textSecondary, fontSize: 10 }}
            yAxisColor={theme.border}
            xAxisColor={theme.border}
            rulesColor={theme.border}
            noOfSections={4}
            spacing={weightData.length > 1 ? Math.max(24, chartWidth / weightData.length) : 40}
            initialSpacing={16}
            curved
          />
        ) : (
          <ThemedText type="small" themeColor="textSecondary">
            Log your weight a couple of times to see the trend.
          </ThemedText>
        )}
        <Button title="Log weight" onPress={() => router.push('/weight/add')} />
      </ThemedView>

      <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <ThemedText type="smallBold">Calories — last 14 days</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            goal {goals?.calories.toLocaleString() ?? '—'}
          </ThemedText>
        </View>
        <BarChart
          data={calorieData}
          width={chartWidth}
          height={140}
          barWidth={Math.max(8, chartWidth / 28)}
          spacing={Math.max(4, chartWidth / 56)}
          roundedTop
          yAxisTextStyle={{ color: theme.textSecondary, fontSize: 10 }}
          xAxisLabelTextStyle={{ color: theme.textSecondary, fontSize: 10 }}
          yAxisColor={theme.border}
          xAxisColor={theme.border}
          rulesColor={theme.border}
          noOfSections={3}
          showReferenceLine1
          referenceLine1Position={goals?.calories ?? 0}
          referenceLine1Config={{ color: theme.streak, dashWidth: 4, dashGap: 4, thickness: 1.5 }}
        />
      </ThemedView>

      <ThemedView type="backgroundElement" style={[styles.card, { borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <ThemedText type="smallBold">Consistency — last 4 weeks</ThemedText>
          <View style={styles.streakRow}>
            <Ionicons name="flame" size={16} color={theme.streak} />
            <ThemedText type="smallBold">{streak} day streak</ThemedText>
          </View>
        </View>
        <View style={styles.grid}>
          {grid.map((key) => (
            <View
              key={key}
              style={[
                styles.dot,
                {
                  backgroundColor: loggedDays.has(key) ? theme.primary : theme.track,
                },
              ]}
            />
          ))}
        </View>
        <ThemedText type="small" themeColor="textSecondary">
          Ends {friendlyDate(grid[grid.length - 1]).toLowerCase()} — a filled square is a day with
          food logged.
        </ThemedText>
      </ThemedView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dot: { width: 22, height: 22, borderRadius: 6 },
});
