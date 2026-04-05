import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, getRoleRedirect } from '@/lib/auth-context';

export default function Index() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getRoleRedirect(user.role), { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  return null;
}
