import React, { createContext, useState, useEffect, ReactNode } from "react";
import { loginUser, registerUser, verifyPin, getProfile, logoutUser } from "../api/auth";

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  isVerified: boolean; // 🔴 NUEVO: estado de verificación
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  verifyUserPin: (email: string, pin: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isVerified, setIsVerified] = useState(false); // 🔴 NUEVO: estado de verificación

  // Verificar autenticación al iniciar
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await getProfile();
        if (data.user) {
          const user = {
            id: data.user.id,
            email: data.user.email,
            name: data.user.firstName || data.user.name || data.user.email.split('@')[0]
          };
          setUser(user);
          setIsVerified(true); // 🔴 Si puede obtener perfil, está verificado
          localStorage.setItem("user", JSON.stringify(user));
          localStorage.setItem("isVerified", "true"); // 🔴 Guardar en localStorage
        }
      } catch (error) {
        console.error("Error checking auth:", error);
        // Fallback a localStorage
        const savedUser = localStorage.getItem("user");
        const savedVerification = localStorage.getItem("isVerified");
        if (savedUser) {
          try {
            const parsedUser = JSON.parse(savedUser);
            setUser(parsedUser);
            setIsVerified(savedVerification === "true"); // 🔴 Restaurar estado de verificación
          } catch (e) {
            localStorage.removeItem("user");
            localStorage.removeItem("isVerified");
          }
        }
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      // 1. Enviar credenciales - esto enviará el PIN
      await loginUser({ email, password });
      
      // 2. Guardar email temporalmente para verify-pin
      localStorage.setItem('pendingVerification', email);
      setIsVerified(false); // 🔴 Resetear estado de verificación
      localStorage.removeItem("isVerified");
      
      // 3. Redirigir a verify-pin
      window.location.href = '/verify-pin';
      
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string) => {
    setLoading(true);
    try {
      await registerUser({ name, email, password });
      
      // Guardar email y nombre temporalmente
      localStorage.setItem('pendingVerification', email);
      localStorage.setItem('pendingName', name);
      localStorage.setItem('isRegistration', 'true');
      setIsVerified(false); // 🔴 Resetear estado de verificación
      localStorage.removeItem("isVerified");
      
      window.location.href = '/verify-pin';
      
    } catch (error) {
      console.error("Error en registro:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const verifyUserPin = async (email: string, pin: string) => {
    setLoading(true);
    try {
      // 1. Verificar el PIN
      const data = await verifyPin({ email, pin });
      
      // 2. Obtener el perfil del usuario autenticado
      const profileData = await getProfile();
      
      // 3. Estructurar y guardar el usuario
      const user = {
        id: profileData.user.id,
        email: profileData.user.email,
        name: profileData.user.firstName || profileData.user.name || profileData.user.email.split('@')[0]
      };
      
      setUser(user);
      setIsVerified(true); // 🔴 MARCAR COMO VERIFICADO
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("isVerified", "true"); // 🔴 Guardar en localStorage
      localStorage.removeItem('pendingVerification');
      localStorage.removeItem('isRegistration');
      localStorage.removeItem('pendingName');
      
      console.log('✅ Usuario autenticado y verificado:', user);
      window.location.href = '/'; // o '/home'
      
    } catch (error) {
      console.error("Error verifying PIN:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await logoutUser();
      console.log('✅ Logout exitoso del backend');
    } catch (error) {
      console.error('Error en logout del backend:', error);
    } finally {
      // Limpiar estado local siempre
      setUser(null);
      setIsVerified(false); // 🔴 Resetear estado de verificación
      localStorage.removeItem("user");
      localStorage.removeItem("isVerified"); // 🔴 Limpiar verificación
      localStorage.removeItem('pendingVerification');
      localStorage.removeItem('isRegistration');
      localStorage.removeItem('pendingName');
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      isVerified, // 🔴 EXPORTAR estado de verificación
      login, 
      register, 
      verifyUserPin, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
};