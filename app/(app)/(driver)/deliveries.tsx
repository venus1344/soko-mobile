import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { getOrders } from '../../../src/api/orders';
import { useAuth } from '../../../src/auth/AuthContext';
import { LoadingSpinner } from '../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../src/components/ErrorBanner';
import { EmptyState } from '../../../src/components/EmptyState';
import { OrderStatusBadge } from '../../../src/components/OrderStatusBadge';
import type { Order } from '../../../src/types/order';
import { formatPrice } from '../../../src/utils/format';

export default function DeliveriesScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'active' | 'completed'>('active');
  const router = useRouter();

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getOrders(0, 50);
      // Filter to only this driver's deliveries
      const myOrders = response.content.filter((o) => o.driverId === String(user!.id));
      setOrders(myOrders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const filtered = orders.filter((o) => {
    if (filter === 'active') return o.status !== 'DELIVERED' && o.status !== 'CANCELLED';
    return o.status === 'DELIVERED' || o.status === 'CANCELLED';
  });

  if (loading) return <LoadingSpinner />;

  return (
    <View className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <View className="flex-row px-4 pt-4 gap-2">
        <TouchableOpacity
          onPress={() => setFilter('active')}
          className={`flex-1 py-2 rounded-lg items-center ${
            filter === 'active' ? 'bg-primary-600' : 'bg-gray-200'
          }`}
        >
          <Text className={filter === 'active' ? 'text-white font-medium' : 'text-gray-600'}>
            Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setFilter('completed')}
          className={`flex-1 py-2 rounded-lg items-center ${
            filter === 'completed' ? 'bg-primary-600' : 'bg-gray-200'
          }`}
        >
          <Text className={filter === 'completed' ? 'text-white font-medium' : 'text-gray-600'}>
            Completed
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/(app)/(driver)/delivery/${item.id}`)}
            className="bg-white rounded-lg p-4 border border-gray-200"
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-sm font-medium text-gray-900">
                Order #{item.id.slice(0, 8)}
              </Text>
              <OrderStatusBadge status={item.status} />
            </View>
            <Text className="text-xs text-gray-500 mt-2">
              {new Date(item.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            <View className="flex-row justify-between mt-2">
              <Text className="text-sm text-gray-600">{item.items.length} item(s)</Text>
              {item.totalAmount != null && (
                <Text className="text-sm font-semibold text-gray-900">
                  {formatPrice(item.totalAmount)}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <EmptyState message={filter === 'active' ? 'No active deliveries' : 'No completed deliveries'} />
        }
        refreshing={loading}
        onRefresh={loadOrders}
      />
    </View>
  );
}
