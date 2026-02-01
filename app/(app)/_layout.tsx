import { View } from 'react-native';
import { Redirect, Slot } from 'expo-router';
import { useAuth } from '../../src/auth/AuthContext';
import { LoadingSpinner } from '../../src/components/LoadingSpinner';
import { useNotifications } from '../../src/hooks/useNotifications';
import { NotificationToast } from '../../src/components/NotificationToast';

export default function AppLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  useNotifications();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <View style={{ flex: 1 }}>
      <NotificationToast />
      <Slot />
    </View>
  );
}
