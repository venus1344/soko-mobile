import { Redirect } from 'expo-router';
import { useAuth } from '../../src/auth/AuthContext';

export default function AppIndex() {
  const { user } = useAuth();

  switch (user?.role) {
    case 'DRIVER':
      return <Redirect href="/(app)/(driver)" />;
    case 'MARKET_OWNER':
      return <Redirect href="/(app)/(market_owner)" />;
    default:
      return <Redirect href="/(app)/(customer)" />;
  }
}
