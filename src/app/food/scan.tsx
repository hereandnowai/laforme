import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { getProductByBarcode } from '@/api/openFoodFacts';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Meal, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function ScanScreen() {
  const theme = useTheme();
  const { meal, date } = useLocalSearchParams<{ meal: Meal; date: string }>();
  const [permission, requestPermission] = useCameraPermissions();
  const [status, setStatus] = useState<'scanning' | 'looking-up' | 'not-found' | 'error'>(
    'scanning',
  );
  const [lastBarcode, setLastBarcode] = useState('');
  const busyRef = useRef(false);

  const onScanned = async ({ data }: { data: string }) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setLastBarcode(data);
    setStatus('looking-up');
    try {
      const item = await getProductByBarcode(data);
      if (item) {
        router.replace({
          pathname: '/food/detail',
          params: { item: JSON.stringify(item), meal, date },
        });
        return;
      }
      setStatus('not-found');
    } catch {
      setStatus('error');
    }
  };

  const rescan = () => {
    busyRef.current = false;
    setStatus('scanning');
  };

  if (!permission) return null;

  if (!permission.granted) {
    return (
      <Screen>
        <ThemedText type="subtitle">Camera access</ThemedText>
        <ThemedText themeColor="textSecondary">
          LaForme uses the camera only to read food barcodes.
        </ThemedText>
        <Button title="Allow camera" onPress={requestPermission} />
        <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <View style={styles.fill}>
      {status === 'scanning' || status === 'looking-up' ? (
        <CameraView
          style={styles.fill}
          barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
          onBarcodeScanned={status === 'scanning' ? onScanned : undefined}
        />
      ) : null}

      <View style={styles.overlay} pointerEvents="box-none">
        <View style={[styles.panel, { backgroundColor: theme.backgroundElement }]}>
          {status === 'scanning' ? (
            <ThemedText type="smallBold">Point the camera at a barcode</ThemedText>
          ) : null}
          {status === 'looking-up' ? (
            <>
              <ActivityIndicator color={theme.primary} />
              <ThemedText type="smallBold">Looking up {lastBarcode}…</ThemedText>
            </>
          ) : null}
          {status === 'not-found' ? (
            <>
              <ThemedText type="smallBold">Not in the database</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {lastBarcode} isn’t on Open Food Facts yet. You can create it as a custom food.
              </ThemedText>
              <Button
                title="Create food"
                onPress={() =>
                  router.replace({ pathname: '/food/custom', params: { meal, date } })
                }
              />
              <Button title="Scan again" variant="secondary" onPress={rescan} />
            </>
          ) : null}
          {status === 'error' ? (
            <>
              <ThemedText type="smallBold">Lookup failed</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Check your connection and try again.
              </ThemedText>
              <Button title="Scan again" variant="secondary" onPress={rescan} />
            </>
          ) : null}
          <Button title="Close" variant="ghost" onPress={() => router.back()} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    padding: Spacing.three,
  },
  panel: {
    borderRadius: 16,
    padding: Spacing.three,
    gap: Spacing.two,
    alignItems: 'center',
  },
});
