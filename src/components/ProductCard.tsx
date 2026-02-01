import { View, Text, TouchableOpacity } from 'react-native';
import type { ProductMarket } from '../types/market';
import { formatPrice } from '../utils/format';

interface ProductCardProps {
  product: ProductMarket;
  onAddToCart?: () => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <View className="bg-white rounded-lg p-4 border border-gray-200">
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-base font-medium text-gray-900">{product.productName}</Text>
          <Text className="text-sm text-gray-500 mt-1">{product.marketName}</Text>
          <Text className="text-lg font-semibold text-primary-600 mt-2">
            {formatPrice(product.effectivePrice)}
          </Text>
          {!product.isAvailable && (
            <Text className="text-xs text-red-500 mt-1">Out of stock</Text>
          )}
        </View>
        {onAddToCart && product.isAvailable && (
          <TouchableOpacity
            onPress={onAddToCart}
            className="bg-primary-600 px-4 py-2 rounded-lg"
          >
            <Text className="text-white text-sm font-medium">Add</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
