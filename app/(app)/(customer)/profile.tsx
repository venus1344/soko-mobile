import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/auth/AuthContext';

export default function CustomerProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/login');
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-gray-50 p-4">
      <View className="bg-white rounded-lg p-6 border border-gray-200 items-center">
        <View className="h-20 w-20 rounded-full bg-primary-100 items-center justify-center mb-4">
          <Text className="text-primary-600 text-3xl font-bold">
            {user?.login.charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text className="text-xl font-bold text-gray-900">{user?.login}</Text>
        <Text className="text-sm text-gray-500 mt-1 capitalize">{user?.role.toLowerCase().replace('_', ' ')}</Text>
      </View>

      <View className="bg-white rounded-lg p-4 border border-gray-200 mt-4 gap-3">
        <View className="flex-row justify-between">
          <Text className="text-sm text-gray-500">Email</Text>
          <Text className="text-sm text-gray-900">{user?.email || '-'}</Text>
        </View>
        <View className="flex-row justify-between">
          <Text className="text-sm text-gray-500">Phone</Text>
          <Text className="text-sm text-gray-900">{user?.phoneNumber || '-'}</Text>
        </View>
      </View>

      <TouchableOpacity
        onPress={handleLogout}
        className="bg-red-50 border border-red-200 rounded-lg py-3 items-center mt-6"
      >
        <Text className="text-red-600 font-semibold">Logout</Text>
      </TouchableOpacity>
    </View>
  );
}
