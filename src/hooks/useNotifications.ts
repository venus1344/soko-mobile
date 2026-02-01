import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { registerPushToken, unregisterPushToken } from '../api/notifications';
import { useAuth } from '../auth/AuthContext';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export function useNotifications() {
  const { isAuthenticated } = useAuth();
  const tokenRef = useRef<string | null>(null);
  const notificationListener = useRef<Notifications.EventSubscription | null>(null);
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      // Unregister token when user logs out
      if (tokenRef.current) {
        unregisterPushToken(tokenRef.current).catch(() => {});
        tokenRef.current = null;
      }
      return;
    }

    async function setup() {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        return;
      }

      const pushToken = await Notifications.getExpoPushTokenAsync();
      tokenRef.current = pushToken.data;

      try {
        await registerPushToken(pushToken.data, 'expo');
      } catch {
        // Token registration failed — will retry on next app launch
      }
    }

    setup();

    notificationListener.current = Notifications.addNotificationReceivedListener(() => {
      // Notification received while app is foregrounded — handled by NotificationToast
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(() => {
      // User tapped the notification — can navigate to relevant screen here
    });

    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [isAuthenticated]);
}
