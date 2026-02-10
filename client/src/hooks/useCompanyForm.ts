// hooks/useCompanyForm.ts
import { useState, useContext } from 'react';
import { companyService } from '../api/companyService';
import { AuthContext } from '../context/AuthContext';
import type { CompanyData } from '../api/companyService';
export const useCompanyForm = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [existingCompany, setExistingCompany] = useState<any>(null);
  const auth = useContext(AuthContext);

  // Cargar compañía existente al inicializar
  const loadExistingCompany = async () => {
    if (!auth?.user?.id) return;
    
    try {
      const company = await companyService.getCompanyByUser(auth.user.id);
      setExistingCompany(company);
      return company;
    } catch (error) {
      console.error('Error loading company:', error);
      return null;
    }
  };

  const submitCompany = async (companyData: CompanyData) => {
    setLoading(true);
    setError(null);
    
    try {
      if (!auth?.user?.id) {
        throw new Error('Usuario no autenticado');
      }

      let companyResponse;
      
      if (existingCompany) {
        // Actualizar compañía existente
        companyResponse = await companyService.updateCompany(existingCompany.id, companyData);
      } else {
        // Crear nueva compañía y asignarla al usuario
        companyResponse = await companyService.createCompany(companyData);
        await companyService.updateUserCompany(auth.user.id, companyResponse.id);
        setExistingCompany(companyResponse);
      }
      
      return companyResponse;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Error al guardar la empresa';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { 
    submitCompany, 
    loading, 
    error, 
    existingCompany,
    loadExistingCompany 
  };
};