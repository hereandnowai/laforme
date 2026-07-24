import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type ReminderSettings = {
  meals: boolean;
  weighIn: boolean;
};

const STORAGE_KEY = 'laforme.reminders';

const MEAL_REMINDERS = [
  { id: 'meal-breakfast', hour: 8, minute: 0, title: 'Breakfast time', body: 'Log your breakfast in LaForme.' },
  { id: 'meal-lunch', hour: 13, minute: 0, title: 'Lunch time', body: 'Log your lunch in LaForme.' },
  { id: 'meal-dinner', hour: 19, minute: 30, title: 'Dinner time', body: 'Log your dinner to keep the streak alive.' },
];
const WEIGH_IN = {
  id: 'weigh-in',
  hour: 9,
  minute: 0,
  title: 'Morning weigh-in',
  body: 'Step on the scale and log today’s weight.',
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function loadReminderSettings(): Promise<ReminderSettings> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as ReminderSettings;
  } catch {
    // fall through to defaults
  }
  return { meals: false, weighIn: false };
}

async function scheduleDaily(reminder: typeof WEIGH_IN): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    identifier: reminder.id,
    content: { title: reminder.title, body: reminder.body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: reminder.hour,
      minute: reminder.minute,
    },
  });
}

/** Apply toggles: request permission if needed, then (re)schedule or cancel. */
export async function applyReminderSettings(settings: ReminderSettings): Promise<ReminderSettings> {
  const wantsAny = settings.meals || settings.weighIn;
  let granted = false;

  if (wantsAny) {
    const current = await Notifications.getPermissionsAsync();
    granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
    if (!granted) settings = { meals: false, weighIn: false };
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  await Notifications.cancelAllScheduledNotificationsAsync();
  if (settings.meals) for (const r of MEAL_REMINDERS) await scheduleDaily(r);
  if (settings.weighIn) await scheduleDaily(WEIGH_IN);

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  return settings;
}
