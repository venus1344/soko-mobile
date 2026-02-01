import { View, Text, TouchableOpacity } from 'react-native';

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <View className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 flex-row items-center justify-between mx-4 mt-2">
      <Text className="text-red-700 flex-1 text-sm">{message}</Text>
      {onDismiss && (
        <TouchableOpacity onPress={onDismiss} className="ml-2">
          <Text className="text-red-500 font-bold text-lg">x</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
