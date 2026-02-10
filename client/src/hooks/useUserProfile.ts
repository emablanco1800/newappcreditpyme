// hooks/useUserProfile.ts
import { useState, useEffect } from 'react';
import { useCurrentUser } from './useCurrentUser';
import { userService } from '../api/usersService';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  mobilePhone?: string;
  dni?: string;
  jobTitle?: string;
  company?: {
    id: string;
    name: string;
    legalName: string;
    taxId: string;
    address?: string;
    city?: string;
    province?: string;
    country?: string;
  };
}

export const useUserProfile = () => {
  const { userId, isAuthenticated } = useCurrentUser();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = async () => {
    if (!userId || !isAuthenticated) {
      setProfile(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const userData = await userService.getUserData(userId);
      
      const userProfile: UserProfile = {
        id: userData.id,
        email: userData.email,
        name: `${userData.firstName} ${userData.lastName}`,
        firstName: userData.firstName,
        lastName: userData.lastName,
        mobilePhone: userData.mobilePhone,
        dni: userData.dni,
        jobTitle: userData.jobTitle,
        company: userData.company
      };
      
      setProfile(userProfile);
    } catch (err) {
      console.error('Error loading user profile:', err);
      setError('Error al cargar el perfil del usuario');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [userId, isAuthenticated]);

  return {
    profile,
    loading,
    error,
    refreshProfile: loadProfile
  };
};