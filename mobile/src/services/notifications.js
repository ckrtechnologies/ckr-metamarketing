import { PermissionsAndroid, Platform } from 'react-native';
import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import {
  AuthorizationStatus,
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  requestPermission,
} from '@react-native-firebase/messaging';
import { ROUTES } from '../navigation/routes';

export const CHANNEL_ID = 'ckr_messages';

function getMessagingSafe() {
  try {
    return getMessaging();
  } catch {
    return null;
  }
}

export async function ensureNotificationChannel() {
  try {
    await notifee.createChannel({
      id: CHANNEL_ID,
      name: 'WhatsApp Messages',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    });
  } catch {
    // Non-fatal
  }
}

export async function requestPushPermission() {
  try {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    const m = getMessagingSafe();
    if (!m) return false;
    const status = await requestPermission(m);
    return (
      status === AuthorizationStatus.AUTHORIZED ||
      status === AuthorizationStatus.PROVISIONAL
    );
  } catch {
    return false;
  }
}

export async function syncFcmToken(registerFn) {
  await ensureNotificationChannel();
  const allowed = await requestPushPermission();
  const m = getMessagingSafe();
  if (!allowed || !m) return () => {};

  try {
    const token = await getToken(m);
    if (token) {
      await registerFn({ fcm_token: token, platform: Platform.OS }).unwrap();
    }
  } catch {
    // Non-fatal if offline or token unavailable
  }

  return onTokenRefresh(m, async newToken => {
    try {
      if (newToken) {
        await registerFn({ fcm_token: newToken, platform: Platform.OS }).unwrap();
      }
    } catch {
      // Ignore refresh failure
    }
  });
}

export async function removeFcmTokenOnLogout(unregisterFn) {
  const m = getMessagingSafe();
  if (!m) return;
  try {
    const token = await getToken(m);
    if (token) {
      await unregisterFn({ fcm_token: token }).unwrap();
    }
  } catch {
    // Best-effort cleanup
  }
}

function openChatFromData(navigationRef, data) {
  if (!data?.conversation_id || !navigationRef?.isReady()) return;
  navigationRef.navigate(ROUTES.M05_CHAT_THREAD, {
    id: data.conversation_id,
    title: data.customer_name || data.customer_phone || 'Chat',
    phone: data.customer_phone || '',
  });
}

export function setupNotificationHandlers(navigationRef, onForegroundMessage) {
  const m = getMessagingSafe();
  if (!m) return () => {};

  ensureNotificationChannel();

  const unsubForeground = onMessage(m, async remoteMessage => {
    if (onForegroundMessage) onForegroundMessage(remoteMessage);
    const title = remoteMessage?.notification?.title || remoteMessage?.data?.customer_name || 'New WhatsApp Message';
    const body = remoteMessage?.notification?.body || '';
    try {
      await notifee.displayNotification({
        title,
        body,
        data: remoteMessage?.data || {},
        android: {
          channelId: CHANNEL_ID,
          importance: AndroidImportance.HIGH,
          pressAction: { id: 'default' },
          sound: 'default',
        },
      });
    } catch {
      // Ignore display error
    }
  });

  const unsubNotifeePress = notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS) {
      openChatFromData(navigationRef, detail?.notification?.data);
    }
  });

  const unsubOpened = onNotificationOpenedApp(m, remoteMessage => {
    openChatFromData(navigationRef, remoteMessage?.data);
  });

  getInitialNotification(m)
    .then(remoteMessage => {
      if (remoteMessage) {
        setTimeout(() => openChatFromData(navigationRef, remoteMessage?.data), 350);
      }
    })
    .catch(() => {});

  return () => {
    unsubForeground();
    unsubNotifeePress();
    unsubOpened();
  };
}
