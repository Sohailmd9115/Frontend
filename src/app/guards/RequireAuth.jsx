import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/authContext';
import FullPageLoader from '@/components/feedback/FullPageLoader';

export default function RequireAuth({ children }) {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageLoader />;
  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}