// src/api/creditApplicationService.ts
import axiosClient from '../lib/axiosClient';

export interface CreditApplicationData {
  userId: string;
  purpose: string;
  amount: number;
  status: string;
  // ✅ Solo campos que existen en tu DB
  months?: number;
  monthlyPayment?: number;
  // Archivos (opcionales)
  creditReport?: File;
  proofOfIncome?: File;
  secureAsset?: File;
}

export interface UpdateCreditApplicationData {
  purpose?: string;
  amount?: number;
  months?: number;
  monthlyPayment?: number;
  status?: string;
}

export interface CreditApplicationResponse {
  id: string;
  userId: string;
  creditReport: string;
  secureAsset: string;
  proofOfIncome: string;
  amount: number;
  months: number;
  // monthlyPayment: float;
  purpose: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  signature: any | null;
  user: any;
}

class FileService {
 // creditApplicationService.ts - VERSIÓN REAL
async createCreditApplication(data: {
  userId: string;
  purpose: string;
  amount: number;
  status: string;
  months?: number;
  monthlyPayment?: number;
}): Promise<CreditApplicationResponse> {
  
  const payload: any = {
    userId: data.userId,
    purpose: data.purpose,
    amount: data.amount,
    status: data.status,
  };

  // Solo agregar si tienen valor
  if (data.months !== undefined && data.months !== null) {
    payload.months = data.months;
  }
  if (data.monthlyPayment !== undefined && data.monthlyPayment !== null) {
    payload.monthlyPayment = data.monthlyPayment;
  }

  console.log('📤 Enviando aplicación REAL al backend:', payload);
  
  try {
    const response = await axiosClient.post<CreditApplicationResponse>('/credit-applications', payload, {
      timeout: 30000,
    });
    
    console.log('✅ Aplicación REAL creada en backend:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ Error creando aplicación REAL:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    throw error;
  }
}

  async createCreditApplicationWithFiles(data: CreditApplicationData): Promise<CreditApplicationResponse> {
    const formData = new FormData();

    // Campos básicos
    formData.append('userId', data.userId);
    formData.append('purpose', data.purpose);
    formData.append('amount', data.amount.toString());
    formData.append('status', data.status);
    
    // Solo datos que existen
    if (data.months !== undefined) {
      formData.append('months', data.months.toString());
    }
    if (data.monthlyPayment !== undefined) {
      formData.append('monthlyPayment', data.monthlyPayment.toString());
    }

    // Archivos
    if (data.creditReport) {
      formData.append('creditReport', data.creditReport);
    }
    if (data.proofOfIncome) {
      formData.append('proofOfIncome', data.proofOfIncome);
    }
    if (data.secureAsset) {
      formData.append('secureAsset', data.secureAsset);
    }

    const response = await axiosClient.post<CreditApplicationResponse>('/credit-applications', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data;
  }

  async getUserApplications(userId: string): Promise<CreditApplicationResponse[]> {
    const response = await axiosClient.get<CreditApplicationResponse[]>(`/credit-applications/user/${userId}`);
    return response.data;
  }

  async getApplicationById(applicationId: string): Promise<CreditApplicationResponse> {
    const response = await axiosClient.get<CreditApplicationResponse>(`/credit-applications/${applicationId}`);
    return response.data;
  }

  async uploadFiles(files: File[]): Promise<{ urls: string[] }> {
    const formData = new FormData();
    
    files.forEach((file) => {
      formData.append('file', file);
    });

    const response = await axiosClient.post<{ urls: string[] }>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async updateCreditApplication(
    applicationId: string, 
    updateData: UpdateCreditApplicationData
  ): Promise<CreditApplicationResponse> {
    const response = await axiosClient.patch<CreditApplicationResponse>(
      `/credit-applications/${applicationId}`, 
      updateData
    );
    return response.data;
  }
}

export const fileService = new FileService();