import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack, usePathname, useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../context/AppContext';
import { configureForegroundNotificationHandler } from '../services/expoNotificationsDriver';
import { extractSlotIdFromNotificationData } from '../services/notifications';
import { COLORS } from '../theme/colors';
import type { MealSlotId } from '../types/diet';

configureForegroundNotificationHandler();

function NavigationOrchestrator() {
  const { ready, prefs } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const lastNotificationResponse = Notifications.useLastNotificationResponse();

  const handledKeysRef = useRef<Set<string>>(new Set());
  const pendingSlotRef = useRef<MealSlotId | null>(null);

  // Cold-start & initial notification response
  useEffect(() => {
    if (!lastNotificationResponse) return;
    const req = lastNotificationResponse.notification.request;
    const key = `${req.identifier}:${lastNotificationResponse.notification.date}`;
    if (handledKeysRef.current.has(key)) return;

    const slotId = extractSlotIdFromNotificationData(
      req.content.data as Record<string, unknown> | undefined
    );
    if (!slotId) return;

    handledKeysRef.current.add(key);
    if (ready) {
      router.push(`/meal/${slotId}`);
    } else {
      pendingSlotRef.current = slotId;
    }
  }, [lastNotificationResponse, ready, router]);

  // Live taps while app is running or backgrounded (even if identifier matches an earlier tap)
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const req = response.notification.request;
      const slotId = extractSlotIdFromNotificationData(
        req.content.data as Record<string, unknown> | undefined
      );
      if (!slotId) return;
      const key = `${req.identifier}:${response.notification.date}:${Date.now()}`;
      handledKeysRef.current.add(key);
      if (ready) {
        router.push(`/meal/${slotId}`);
      } else {
        pendingSlotRef.current = slotId;
      }
    });
    return () => sub.remove();
  }, [ready, router]);

  // First-launch onboarding vs pending deep link once ready
  useEffect(() => {
    if (!ready) return;

    if (pendingSlotRef.current) {
      const target = pendingSlotRef.current;
      pendingSlotRef.current = null;
      router.push(`/meal/${target}`);
      return;
    }

    if (!prefs.onboardingCompleted && pathname !== '/onboarding') {
      router.replace('/onboarding');
    }
  }, [ready, prefs.onboardingCompleted, pathname, router]);

  if (!ready) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.surface },
        headerTintColor: COLORS.text,
        headerTitleStyle: { fontWeight: '800', fontSize: 18 },
        contentStyle: { backgroundColor: COLORS.bg },
      }}
    >
      <Stack.Screen
        name="index"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="onboarding"
        options={{ title: 'Menu Review & Setup', headerBackVisible: false }}
      />
      <Stack.Screen
        name="meal/[slotId]"
        options={{ title: 'Kya Kha Sakta Hoon?' }}
      />
      <Stack.Screen
        name="reminders"
        options={{ title: 'Daily Reminders (IST)' }}
      />
      <Stack.Screen
        name="menu-review"
        options={{ title: 'Menu & Portion Review' }}
      />
      <Stack.Screen
        name="recipes"
        options={{ title: 'Saare Foods & Recipes' }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <NavigationOrchestrator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bg,
  },
});
