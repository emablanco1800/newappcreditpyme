// hooks/useCompany.ts
import { useState, useEffect } from 'react';
import { useCurrentUser } from './useCurrentUser';
import { companyService } from '../api/companyService';

export interface CompanyData {
  id: string;
  name: string;
  legalName: string;
  taxId: string;
  address?: string;
  city?: string;
  province?: string;
  country?: string;
}

export const useCompany = () => {
  const { userId, isAuthenticated } = useCurrentUser();
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCompany = async () => {
    if (!userId || !isAuthenticated) {
      setCompany(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const companyData = await companyService.getCompanyByUser(userId);
      setCompany(companyData);
    } catch (err: any) {
      if (err.response?.status === 404) {
        // Compañía no encontrada - no es un error
        setCompany(null);
      } else {
        console.error('Error loading company:', err);
        setError('Error al cargar los datos de la compañía');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompany();
  }, [userId, isAuthenticated]);

  return {
    company,
    loading,
    error,
    hasCompany: !!company,
    refreshCompany: loadCompany
  };
};