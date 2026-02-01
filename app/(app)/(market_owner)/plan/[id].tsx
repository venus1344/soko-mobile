import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getProcurementPlan, patchProcurementPlan } from '../../../../src/api/procurement';
import { LoadingSpinner } from '../../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../../src/components/ErrorBanner';
import type { ProcurementPlan } from '../../../../src/types/procurement';

export default function PlanDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [plan, setPlan] = useState<ProcurementPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) loadPlan();
  }, [id]);

  const loadPlan = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getProcurementPlan(id!);
      setPlan(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load plan');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = () => {
    if (!plan) return;
    Alert.alert('Mark Complete', `Mark "${plan.name}" as complete?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Complete',
        onPress: async () => {
          try {
            setUpdating(true);
            setError(null);
            const updated = await patchProcurementPlan(plan.id, { complete: true });
            setPlan(updated);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update plan');
          } finally {
            setUpdating(false);
          }
        },
      },
    ]);
  };

  if (loading) return <LoadingSpinner />;
  if (!plan) return <ErrorBanner message="Plan not found" />;

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <View className="p-4 gap-4">
        <View className="bg-white rounded-lg p-4 border border-gray-200">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-xl font-bold text-gray-900 flex-1">{plan.name}</Text>
            <View className={`px-3 py-1 rounded-full ${plan.complete ? 'bg-green-100' : 'bg-yellow-100'}`}>
              <Text className={`text-sm font-medium ${plan.complete ? 'text-green-800' : 'text-yellow-800'}`}>
                {plan.complete ? 'Complete' : 'Pending'}
              </Text>
            </View>
          </View>

          {plan.orderId && (
            <View className="flex-row justify-between py-2 border-t border-gray-100">
              <Text className="text-sm text-gray-500">Linked Order</Text>
              <Text className="text-sm text-gray-900">#{plan.orderId.slice(0, 8)}</Text>
            </View>
          )}

          <View className="flex-row justify-between py-2 border-t border-gray-100">
            <Text className="text-sm text-gray-500">Created</Text>
            <Text className="text-sm text-gray-900">
              {new Date(plan.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
        </View>

        {!plan.complete && (
          <TouchableOpacity
            onPress={handleMarkComplete}
            disabled={updating}
            className={`rounded-lg py-3.5 items-center ${updating ? 'bg-primary-400' : 'bg-primary-600'}`}
          >
            <Text className="text-white font-semibold">
              {updating ? 'Updating...' : 'Mark as Complete'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}
