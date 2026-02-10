// src/services/companyService.ts
import axiosClient from '../lib/axiosClient';

export interface CompanyData {
  name: string;
  legalName: string;
  taxId: string;
  address: string;
  city: string;
  country: string;
  industry: string;
  postalCode: string;
  province: string;
}

export interface CompanyResponse {
  id: string;
  name: string;
  legalName: string;
  taxId: string;
  createdAt: string;
  updatedAt: string;
  address: string;
  city: string;
  country: string;
  industry: string;
  postalCode: string;
  province: string;
}

class CompanyService {
  async createCompany(companyData: CompanyData): Promise<CompanyResponse> {
    // NO enviar userId aquí - crear solo la compañía
    const response = await axiosClient.post<CompanyResponse>('/companies', companyData);
    return response.data;
  }

  async updateUserCompany(userId: string, companyId: string): Promise<void> {
    // Actualizar el usuario para asignarle el companyId
    await axiosClient.patch(`/users/${userId}`, {
      companyId: companyId
    });
  }


    async updateCompany(companyId: string, companyData: CompanyData): Promise<CompanyResponse> {
    const response = await axiosClient.patch<CompanyResponse>(`/companies/${companyId}`, companyData);
    return response.data;
  }

    async getCompanyByUser(userId: string): Promise<CompanyResponse | null> {
    try {
      const response = await axiosClient.get(`/users/${userId}/company`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null; // No existe compañía para este usuario
      }
      throw error;
    }
  }


   async getOrCreateCompany(userId: string, companyData: CompanyData): Promise<CompanyResponse> {
    // Verificar si el usuario ya tiene una compañía
    const existingCompany = await this.getCompanyByUser(userId);
    
    if (existingCompany) {
      // Actualizar compañía existente
      return await this.updateCompany(existingCompany.id, companyData);
    } else {
      // Crear nueva compañía
      const newCompany = await this.createCompany(companyData);
      await this.updateUserCompany(userId, newCompany.id);
      return newCompany;
    }
  }

}

export const companyService = new CompanyService();