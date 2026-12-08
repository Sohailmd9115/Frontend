import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/authContext';

export default function RequireRole({ roles, children }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <Navigate to="/403" replace />;
  return children;
}