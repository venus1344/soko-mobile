import { View, Text } from 'react-native';
import type { OrderStatus } from '../types/order';

const statusColors: Record<OrderStatus, { bg: string; text: string }> = {
  PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800' },
  CONFIRMED: { bg: 'bg-blue-100', text: 'text-blue-800' },
  PROCESSING: { bg: 'bg-purple-100', text: 'text-purple-800' },
  IN_TRANSIT: { bg: 'bg-orange-100', text: 'text-orange-800' },
  DELIVERED: { bg: 'bg-green-100', text: 'text-green-800' },
  CANCELLED: { bg: 'bg-red-100', text: 'text-red-800' },
};

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const colors = statusColors[status] ?? { bg: 'bg-gray-100', text: 'text-gray-800' };

  return (
    <View className={`px-2 py-1 rounded-full ${colors.bg}`}>
      <Text className={`text-xs font-medium ${colors.text}`}>
        {status.replace('_', ' ')}
      </Text>
    </View>
  );
}
