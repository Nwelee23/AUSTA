import { Redirect } from 'expo-router';
import { useAuthStore } from '../src/store/auth-store';
import { UserRole } from '../src/types';

export default function Index() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  if (!token || !user) return <Redirect href="/welcome" />;
  if (user.role === UserRole.ADMIN) return <Redirect href="/admin-dashboard" />;
  if (user.role === UserRole.CRAFTSMAN) return <Redirect href="/dashboard" />;
  return <Redirect href="/home" />;
}
