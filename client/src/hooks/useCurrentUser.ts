// hooks/useCurrentUser.ts - versión con debug
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export const useCurrentUser = () => {
  const auth = useContext(AuthContext);
  
  if (!auth) {
    throw new Error('useCurrentUser debe ser usado dentro de AuthProvider');
  }

  // Debug
  console.log('=== useCurrentUser Debug ===');
  console.log('🔍 AuthContext user:', auth.user);
  console.log('🔍 User ID:', auth.user?.id);
  console.log('🔍 Tipo de ID:', typeof auth.user?.id);
  console.log('============================');

  return {
    user: auth.user,
    userId: auth.user?.id,
    isAuthenticated: !!auth.user?.id
  };
};