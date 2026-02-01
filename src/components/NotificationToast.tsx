import { useEffect, useRef, useState } from 'react';
import { View, Text, Animated } from 'react-native';
import * as Notifications from 'expo-notifications';

const AUTO_DISMISS_MS = 4000;

interface ToastData {
  title: string;
  body: string;
}

export function NotificationToast() {
  const [toast, setToast] = useState<ToastData | null>(null);
  const translateY = useRef(new Animated.Value(-100)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener((notification) => {
      const { title, body } = notification.request.content;
      if (title || body) {
        setToast({ title: title ?? '', body: body ?? '' });
      }
    });

    return () => {
      subscription.remove();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;

    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
    }).start();

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      Animated.timing(translateY, {
        toValue: -100,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setToast(null));
    }, AUTO_DISMISS_MS);
  }, [toast, translateY]);

  if (!toast) return null;

  return (
    <Animated.View
      style={{ transform: [{ translateY }] }}
      className="absolute top-0 left-0 right-0 z-50 px-4 pt-14 pb-3"
    >
      <View className="bg-white rounded-xl px-4 py-3 shadow-lg border border-gray-200">
        {toast.title ? (
          <Text className="text-sm font-semibold text-gray-900">{toast.title}</Text>
        ) : null}
        {toast.body ? (
          <Text className="text-sm text-gray-600 mt-0.5">{toast.body}</Text>
        ) : null}
      </View>
    </Animated.View>
  );
}
