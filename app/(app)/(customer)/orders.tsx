import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { getOrders } from '../../../src/api/orders';
import { LoadingSpinner } from '../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../src/components/ErrorBanner';
import { EmptyState } from '../../../src/components/EmptyState';
import { OrderStatusBadge } from '../../../src/components/OrderStatusBadge';
import type { Order } from '../../../src/types/order';
import { formatPrice } from '../../../src/utils/format';

export default function OrdersScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const router = useRouter();

  const loadOrders = useCallback(async (pageNum = 0, append = false) => {
    try {
      if (!append) setLoading(true);
      setError(null);
      const response = await getOrders(pageNum);
      setOrders((prev) => (append ? [...prev, ...response.content] : response.content));
      setHasMore(!response.last);
      setPage(pageNum);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const loadMore = () => {
    if (hasMore && !loading) {
      loadOrders(page + 1, true);
    }
  };

  if (loading && orders.length === 0) return <LoadingSpinner />;

  return (
    <View className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/(app)/(customer)/order/${item.id}`)}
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
        ListEmptyComponent={<EmptyState message="No orders yet" />}
        refreshing={loading}
        onRefresh={() => loadOrders(0)}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
}
