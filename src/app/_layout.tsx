import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { useAuth } from '@/store/auth';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { initializing, user, profile, profileLoading, init } = useAuth();

  useEffect(() => init(), [init]);

  // Until auth + user doc resolve, render nothing behind the splash overlay.
  const ready = !initializing && (!user || !profileLoading);
  const signedIn = !!user;
  const onboarded = signedIn && !!profile;

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      {ready ? (
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={!signedIn}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
          <Stack.Protected guard={signedIn && !onboarded}>
            <Stack.Screen name="(onboarding)" />
          </Stack.Protected>
          <Stack.Protected guard={onboarded}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="food/search" options={{ presentation: 'modal' }} />
            <Stack.Screen name="food/detail" />
            <Stack.Screen name="food/quick-add" />
            <Stack.Screen name="food/custom" />
            <Stack.Screen name="food/scan" />
            <Stack.Screen name="exercise/add" options={{ presentation: 'modal' }} />
            <Stack.Screen name="weight/add" options={{ presentation: 'modal' }} />
            <Stack.Screen name="settings/goals" options={{ presentation: 'modal' }} />
          </Stack.Protected>
        </Stack>
      ) : null}
    </ThemeProvider>
  );
}
