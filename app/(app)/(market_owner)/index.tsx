import { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { getProcurementPlans } from '../../../src/api/procurement';
import { LoadingSpinner } from '../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../src/components/ErrorBanner';
import { EmptyState } from '../../../src/components/EmptyState';
import type { ProcurementPlan } from '../../../src/types/procurement';

export default function ProcurementPlansScreen() {
  const [plans, setPlans] = useState<ProcurementPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getProcurementPlans(0, 50);
      setPlans(response.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load procurement plans');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <View className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <FlatList
        data={plans}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => router.push(`/(app)/(market_owner)/plan/${item.id}`)}
            className="bg-white rounded-lg p-4 border border-gray-200"
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-medium text-gray-900 flex-1">{item.name}</Text>
              <View className={`px-2 py-1 rounded-full ${item.complete ? 'bg-green-100' : 'bg-yellow-100'}`}>
                <Text className={`text-xs font-medium ${item.complete ? 'text-green-800' : 'text-yellow-800'}`}>
                  {item.complete ? 'Complete' : 'Pending'}
                </Text>
              </View>
            </View>
            {item.orderId && (
              <Text className="text-xs text-gray-500 mt-2">
                Order: #{item.orderId.slice(0, 8)}
              </Text>
            )}
            <Text className="text-xs text-gray-400 mt-1">
              {new Date(item.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<EmptyState message="No procurement plans" />}
        refreshing={loading}
        onRefresh={loadPlans}
      />
    </View>
  );
}
