// hooks/useUserForm.ts
import { useState } from "react";
import { userService } from "../api/usersService";

export interface UserFormData {
  firstName: string;
  lastName: string;
  dni: string;
  jobTitle: string;
  businessEmail: string;
  mobilePhone: string;
  province: string;
  city: string;
  address: string;
}

export const useUserForm = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitUser = async (userId: string, data: UserFormData) => {
    console.log("🔄 Enviando datos del usuario:", { userId, data });
    
    setLoading(true);
    setError(null);
    
    try {
      // Preparar datos para el backend (excluir businessEmail si es el mismo que el email principal)
      const updateData = {
        firstName: data.firstName,
        lastName: data.lastName,
        dni: data.dni,
        jobTitle: data.jobTitle,
        mobilePhone: data.mobilePhone,
        province: data.province,
        city: data.city,
        address: data.address
      };

      console.log("📤 Actualizando usuario con datos:", updateData);
      
      const response = await userService.updateUser(userId, updateData);
      console.log("✅ Usuario actualizado:", response);
      
      return response;
    } catch (err: any) {
      console.error("❌ Error en submitUser:", err.response?.data || err.message);
      const errorMessage = err.response?.data?.message || 'Ocurrió un error al guardar los datos del usuario.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { 
    submitUser, 
    loading, 
    error
  };
};