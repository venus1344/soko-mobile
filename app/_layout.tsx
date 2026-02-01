import '../global.css';
import { Slot } from 'expo-router';
import { AuthProvider } from '../src/auth/AuthContext';
import { CartProvider } from '../src/hooks/useCart';

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <Slot />
      </CartProvider>
    </AuthProvider>
  );
}
