import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthContext';
import { ROLE_CONFIG } from '@/utils/roles';
import FullPageLoader from '@/components/feedback/FullPageLoader';

export default function PublicOnly({ children }) {
  const { status, user } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') return <Navigate to={ROLE_CONFIG[user.role].home} replace />;
  return children;
}