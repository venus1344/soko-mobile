import { View, Text, TouchableOpacity } from 'react-native';
import type { CustomerAddress } from '../types/address';

interface AddressCardProps {
  address: CustomerAddress;
  onPress?: () => void;
  onDelete?: () => void;
  selected?: boolean;
}

export function AddressCard({ address, onPress, onDelete, selected }: AddressCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`bg-white rounded-lg p-4 border ${selected ? 'border-primary-500' : 'border-gray-200'}`}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <View className="flex-row items-center gap-2">
            <Text className="text-base font-medium text-gray-900">{address.label}</Text>
            {address.isDefault && (
              <View className="bg-primary-100 px-2 py-0.5 rounded-full">
                <Text className="text-xs text-primary-700 font-medium">Default</Text>
              </View>
            )}
          </View>
          <Text className="text-sm text-gray-600 mt-1">{address.address}</Text>
          <Text className="text-sm text-gray-500">{address.city}</Text>
        </View>
        {onDelete && (
          <TouchableOpacity onPress={onDelete} className="ml-2 p-2">
            <Text className="text-red-500 text-sm">Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}
