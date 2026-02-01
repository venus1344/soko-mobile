import { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import { getAddresses, createAddress, deleteAddress, patchAddress } from '../../../src/api/addresses';
import { LoadingSpinner } from '../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../src/components/ErrorBanner';
import { EmptyState } from '../../../src/components/EmptyState';
import { AddressCard } from '../../../src/components/AddressCard';
import type { CustomerAddress } from '../../../src/types/address';

export default function AddressesScreen() {
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAddresses(0, 50);
      setAddresses(response.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load addresses');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!label.trim() || !address.trim() || !city.trim()) {
      setError('Please fill in all fields');
      return;
    }
    try {
      setSaving(true);
      setError(null);
      await createAddress({
        label: label.trim(),
        address: address.trim(),
        city: city.trim(),
        isDefault,
      });
      setShowAdd(false);
      setLabel('');
      setAddress('');
      setCity('');
      setIsDefault(false);
      loadAddresses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create address');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (addr: CustomerAddress) => {
    Alert.alert('Delete Address', `Delete "${addr.label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteAddress(addr.id);
            loadAddresses();
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete address');
          }
        },
      },
    ]);
  };

  const handleSetDefault = async (addr: CustomerAddress) => {
    try {
      await patchAddress(addr.id, { isDefault: true });
      loadAddresses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update address');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <View className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <FlatList
        data={addresses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <AddressCard
            address={item}
            onPress={() => handleSetDefault(item)}
            onDelete={() => handleDelete(item)}
          />
        )}
        ListEmptyComponent={<EmptyState message="No addresses saved" />}
        ListHeaderComponent={
          <TouchableOpacity
            onPress={() => setShowAdd(true)}
            className="bg-primary-600 rounded-lg py-3 items-center mb-2"
          >
            <Text className="text-white font-semibold">+ Add Address</Text>
          </TouchableOpacity>
        }
        refreshing={loading}
        onRefresh={loadAddresses}
      />

      <Modal visible={showAdd} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-2xl p-6">
            <Text className="text-lg font-bold text-gray-900 mb-4">New Address</Text>

            <View className="gap-3">
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">Label *</Text>
                <TextInput
                  value={label}
                  onChangeText={setLabel}
                  placeholder="e.g. Home, Office"
                  className="border border-gray-300 rounded-lg px-3 py-2.5 text-base"
                />
              </View>
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">Address *</Text>
                <TextInput
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Street address"
                  className="border border-gray-300 rounded-lg px-3 py-2.5 text-base"
                />
              </View>
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-1">City *</Text>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="City"
                  className="border border-gray-300 rounded-lg px-3 py-2.5 text-base"
                />
              </View>
              <TouchableOpacity
                onPress={() => setIsDefault(!isDefault)}
                className="flex-row items-center gap-2"
              >
                <View className={`w-5 h-5 rounded border ${isDefault ? 'bg-primary-600 border-primary-600' : 'border-gray-300'}`} />
                <Text className="text-sm text-gray-700">Set as default</Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row gap-3 mt-6">
              <TouchableOpacity
                onPress={() => setShowAdd(false)}
                className="flex-1 py-3 items-center rounded-lg border border-gray-300"
              >
                <Text className="text-gray-700 font-medium">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAdd}
                disabled={saving}
                className={`flex-1 py-3 items-center rounded-lg ${saving ? 'bg-primary-400' : 'bg-primary-600'}`}
              >
                <Text className="text-white font-medium">{saving ? 'Saving...' : 'Save'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
