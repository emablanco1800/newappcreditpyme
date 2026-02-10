// components/ProfileMenu.tsx
import { useRef, useEffect, useState } from 'react';
import {
  ChevronDown,
  User,
  Briefcase,
  FileText,
  Settings,
  LogOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ProfileMenuProps {
  user: {
    name?: string;
    email?: string;
  };
  onLogout: () => void;
}

export const ProfileMenu = ({ user, onLogout }: ProfileMenuProps) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleToggleProfileMenu = () => {
    setIsProfileMenuOpen(prev => !prev);
  };

  const handleMiPerfil = () => {
    console.log('Navegar a Mi Perfil');
    setIsProfileMenuOpen(false);
  };

  const handleMiEmpresa = () => {
    console.log('Navegar a Mi Empresa');
    setIsProfileMenuOpen(false);
  };

  const handleMisSolicitudes = () => {
    console.log('Navegar a Mis Solicitudes');
    navigate("/solicitude");
    setIsProfileMenuOpen(false);
  };

  const handlePreferencias = () => {
    console.log('Abrir Preferencias');
    setIsProfileMenuOpen(false);
  };

  const handleCerrarSesion = () => {
    onLogout();
    setIsProfileMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative flex items-center gap-4 mt-10" ref={profileMenuRef}>
      <button
        onClick={handleToggleProfileMenu}
        className="flex items-center gap-3 bg-white px-3 py-2 rounded-full shadow-sm border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        aria-haspopup="true"
        aria-expanded={isProfileMenuOpen}
      >
        <div
          className="w-8 h-8 text-white rounded-full flex items-center justify-center font-medium"
          style={{
            background: 'linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)'
          }}
        >
          {user?.name ? user.name.charAt(0).toUpperCase() : 'JP'}
        </div>
        <span className="text-sm font-medium">{user?.name ?? 'Juan Perez'}</span>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
      </button>

      {isProfileMenuOpen && (
        <div className="absolute right-0 mt-2 top-full w-60 bg-white rounded-lg shadow-xl py-2 z-20 border border-gray-100">
          <button
            onClick={handleMiPerfil}
            className="flex items-center gap-3 w-full px-4 py-2 text-gray-700 hover:bg-gray-100 text-sm"
          >
            <User className="w-4 h-4 text-gray-500" />
            Mi Perfil
          </button>
          <button
            onClick={handleMiEmpresa}
            className="flex items-center gap-3 w-full px-4 py-2 text-gray-700 hover:bg-gray-100 text-sm"
          >
            <Briefcase className="w-4 h-4 text-gray-500" />
            Mi Empresa
          </button>
          <button
            onClick={handleMisSolicitudes}
            className="flex items-center gap-3 w-full px-4 py-2 text-gray-700 hover:bg-gray-100 text-sm"
          >
            <FileText className="w-4 h-4 text-gray-500" />
            Mis Solicitudes
          </button>
          <button
            onClick={handlePreferencias}
            className="flex items-center gap-3 w-full px-4 py-2 text-gray-700 hover:bg-gray-100 text-sm"
          >
            <Settings className="w-4 h-4 text-gray-500" />
            Preferencias
          </button>

          <div className="border-t border-gray-200 my-2"></div>

          <button
            onClick={handleCerrarSesion}
            className="flex items-center gap-3 w-full px-4 py-2 text-red-600 hover:bg-red-50 text-sm"
          >
            <LogOut className="w-4 h-4 text-red-600" />
            Cerrar Sesión
          </button>
        </div>
      )}
    </div>
  );
};