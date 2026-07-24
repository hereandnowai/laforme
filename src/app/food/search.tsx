import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';

import { searchFoods } from '@/api/openFoodFacts';
import { FoodRow } from '@/components/food-row';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { ChoiceList } from '@/components/ui/choice-list';
import { TextField } from '@/components/ui/text-field';
import { Meal, MealLabels, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useCustomFoods, useRecentFoods } from '@/store/foods';
import { FoodItem } from '@/types/models';

type Tab = 'search' | 'recent' | 'mine';

export default function FoodSearchScreen() {
  const theme = useTheme();
  const { meal, date } = useLocalSearchParams<{ meal: Meal; date: string }>();
  const [tab, setTab] = useState<Tab>('search');
  const [queryText, setQueryText] = useState('');
  const [results, setResults] = useState<FoodItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const recents = useRecentFoods();
  const custom = useCustomFoods();

  // Debounced Open Food Facts search.
  useEffect(() => {
    const trimmed = queryText.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    setError('');
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const found = await searchFoods(trimmed, controller.signal);
        setResults(found);
        setSearching(false);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Search failed — check your connection.');
          setSearching(false);
        }
      }
    }, 450);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [queryText]);

  const openDetail = (item: FoodItem) => {
    router.push({
      pathname: '/food/detail',
      params: { item: JSON.stringify(item), meal, date },
    });
  };

  const listFor = { search: results, recent: recents, mine: custom }[tab];
  const emptyText = {
    search:
      queryText.trim().length < 2
        ? 'Type at least 2 characters to search the Open Food Facts database.'
        : searching
          ? ''
          : 'No foods found — try a simpler name, or use Quick add.',
    recent: 'Foods you log will appear here for quick re-adding.',
    mine: 'Create your own foods for things you eat often.',
  }[tab];

  return (
    <Screen scroll={false}>
      <ThemedText type="subtitle">Add to {MealLabels[meal ?? 'snacks']}</ThemedText>
      <TextField
        value={queryText}
        onChangeText={setQueryText}
        placeholder="Search foods…"
        autoFocus
        autoCorrect={false}
        error={error}
      />
      <ChoiceList
        horizontal
        options={[
          { value: 'search', label: 'Search' },
          { value: 'recent', label: 'Recent' },
          { value: 'mine', label: 'My Foods' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {searching && tab === 'search' ? <ActivityIndicator color={theme.primary} /> : null}
      <FlatList
        data={listFor}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <FoodRow item={item} onPress={() => openDetail(item)} />}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          emptyText ? (
            <ThemedText type="small" themeColor="textSecondary" style={styles.empty}>
              {emptyText}
            </ThemedText>
          ) : null
        }
        style={styles.fill}
      />
      <View style={styles.footer}>
        <Button
          title="Scan"
          style={styles.fill}
          onPress={() => router.push({ pathname: '/food/scan', params: { meal, date } })}
        />
        <Button
          title="Quick add"
          variant="secondary"
          style={styles.fill}
          onPress={() => router.push({ pathname: '/food/quick-add', params: { meal, date } })}
        />
        <Button
          title="Create food"
          variant="secondary"
          style={styles.fill}
          onPress={() => router.push({ pathname: '/food/custom', params: { meal, date } })}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  list: { gap: Spacing.two, paddingBottom: Spacing.three },
  empty: { textAlign: 'center', marginTop: Spacing.four },
  footer: { flexDirection: 'row', gap: Spacing.two },
});
