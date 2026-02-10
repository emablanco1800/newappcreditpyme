// src/api/signatureService.ts
import api from '../lib/axiosClient'; // Asegúrate de que esta ruta sea correcta

export interface CreateSignatureRequest {
  userId: string;
  applicationId: string;
  signatureData: string;
}

export interface SignatureResponse {
  id: string;
  userId: string;
  applicationId: string;
  signatureUrl: string;
  signedAt: string;
}

export const signatureService = {
  async createSignature(data: CreateSignatureRequest): Promise<SignatureResponse> {
    try {
      console.log('📤 Enviando datos de firma:', {
        userId: data.userId,
        applicationId: data.applicationId,
        signatureDataLength: data.signatureData.length
      });
      
      const response = await api.post<SignatureResponse>('/signatures', data);
      console.log('✅ Respuesta del servidor:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Error del servidor:', error.response?.data);
      throw new Error(error.response?.data?.message || error.message || 'Error al crear la firma');
    }
  },

  async getSignatureById(id: string): Promise<SignatureResponse> {
    const response = await api.get<SignatureResponse>(`/signatures/${id}`);
    return response.data;
  },

  async getSignatureByApplication(applicationId: string): Promise<SignatureResponse> {
    const response = await api.get<SignatureResponse>(`/signatures/application/${applicationId}`);
    return response.data;
  }
};

export default signatureService;