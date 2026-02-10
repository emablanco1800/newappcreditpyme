import { useState, useRef, useEffect } from 'react';
import {
  Home,
  Bell,
  FileText,
  HelpCircle,
  Receipt,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  Clock,
  ClipboardList,
  Folder,
  CreditCard,
  Briefcase as DetailsIcon,
  User, 
  Settings,
  LogOut,
  Briefcase,
  FileSearch
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import FormsPage from './FormsPage';
import clickcreditLogo from '../assets/images/clickcredit.png';

// Hooks y servicios
import { useUserProfile } from '../hooks/useUserProfile';
import { useCompany } from '../hooks/useCompany';
import { useNavigate } from 'react-router-dom';
import { fileService, CreditApplicationResponse } from '../api/creditApplicationService';

type Panel = 'solicitud' | 'detalles' | 'documentacion' | 'pagos';
type MainIcon = 'home' | 'receipt' | 'bell' | 'filetext';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const [activePanel, setActivePanel] = useState<Panel>('solicitud');
  const [activeMainIcon, setActiveMainIcon] = useState<MainIcon>('home');
  const [view, setView] = useState<'dashboard' | 'solicitud'>('dashboard');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const { profile, loading: profileLoading } = useUserProfile();
  const { company, loading: companyLoading } = useCompany();
  const navigate = useNavigate();

  // 🧩 Estado para la aplicación de crédito
  const [application, setApplication] = useState<CreditApplicationResponse | null>(null);
  const [loadingApp, setLoadingApp] = useState(true);

  // 🧩 Obtener aplicación del usuario al montar
  useEffect(() => {
    const fetchApplication = async () => {
      if (!user?.id) return;
      try {
        setLoadingApp(true);
        const apps = await fileService.getUserApplications(user.id);
        if (apps.length > 0) {
          // Usamos la última (por fecha)
          const sorted = [...apps].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setApplication(sorted[0]);
        } else {
          setApplication(null);
        }
      } catch (err) {
        console.error('❌ Error al cargar la aplicación:', err);
        setApplication(null);
      } finally {
        setLoadingApp(false);
      }
    };
    fetchApplication();
  }, [user?.id]);

  // 🧠 Datos derivados (o placeholders)
  const amount = application?.amount || 0;
  const months = application?.months || 0;
  const status = application?.status || 'PENDING';
  const purpose = application?.purpose || 'Sin propósito';
  const requestedRate = 75; // podrías traerlo de la DB en el futuro

  const companyName = company?.name || 'Empresa no registrada';
  const cuit = company?.taxId || 'Sin CUIT';
  const phone = profile?.mobilePhone || '+54 11 4567 8900';
  const legalRep = profile?.firstName || 'Nombre no disponible';
  const repEmail = profile?.email || user?.email || 'Email no disponible';
  const repTitle = profile?.jobTitle || '';

  const hasApplication = !!application;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Función para estado visual
  const getRequestStatus = () => {
    switch (status) {
      case 'PENDING':
        return { status: 'Pendiente', message: 'En revisión', icon: Clock, color: 'yellow' };
      case 'IN_REVIEW':
        return { status: 'En revisión', message: 'Evaluando documentación', icon: ClipboardList, color: 'amber' };
      case 'APPROVED':
        return { status: 'Aprobada', message: 'Pendiente de firma', icon: CheckCircle, color: 'green' };
      case 'REJECTED':
        return { status: 'Rechazada', message: 'Ver motivos de rechazo', icon: AlertTriangle, color: 'red' };
      default:
        return { status: 'Pendiente', message: 'En revisión', icon: Clock, color: 'yellow' };
    }
  };

  const statusData = getRequestStatus();

  const getButtonClasses = (panelName: Panel) => {
    const isActive = activePanel === panelName;
    return `flex items-center gap-3 p-3 rounded-lg font-medium transition-colors ${
      isActive
        ? 'text-white font-semibold bg-blue-600 shadow-md'
        : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
    }`;
  };

  const getMainIconClasses = (iconName: MainIcon) => {
    const isActive = activeMainIcon === iconName;
    return `p-3 rounded-lg text-white hover:bg-blue-500/80 ${isActive ? 'bg-blue-500' : ''}`;
  };

  const getStatusClasses = () => {
    const color = statusData.color;
    return {
      bg: `bg-${color}-100`,
      iconColor: `text-${color}-600`,
      textColor: `text-${color}-700`,
    };
  };

  const statusClasses = getStatusClasses();

  const handleMainIconClick = (iconName: MainIcon) => {
    setActiveMainIcon(iconName);
    if (iconName === 'home') setView('dashboard');
    else if (iconName === 'receipt') setView('solicitud');
  };

  // Perfil
  const handleToggleProfileMenu = () => setIsProfileMenuOpen(prev => !prev);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMisSolicitudes = () => {
    navigate("/solicitude");
    setIsProfileMenuOpen(false);
  };

  const handleCerrarSesion = () => {
    logout();
    setIsProfileMenuOpen(false);
  };

  const handleNuevaSolicitud = () => {
    setView('solicitud');
    setActiveMainIcon('receipt');
  };

  if (loadingApp) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-gray-600">Cargando datos de la solicitud...</p>
      </div>
    );
  }

  // --- FIN LÓGICA DEL MENÚ DE PERFIL ---

  return (
    <div className="min-h-screen flex justify-center bg-(--color-fondo)">
      {/* === Contenido principal (Dashboard / Solicitud) === */}
      <main className="">
        {view === 'dashboard' ? (
          <>
            {/* --- Cuadrícula 2x2 para los paneles --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* === Resumen de la solicitud === */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex flex-col">
                    <h3 className="text-lg font-semibold text-gray-800 ">Resumen de la solicitud</h3>
                    {hasApplication ? (
                      <div className="mt-4 flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full ${statusClasses.bg} flex items-center justify-center`}>
                          <statusData.icon className={`w-5 h-5 ${statusClasses.iconColor}`} />
                        </div>
                        <div className='flex flex-col'>
                          <div className={`text-sm ${statusClasses.textColor} font-bold`}>{statusData.status}</div>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                          <FileSearch className="w-5 h-5 text-gray-400" />
                        </div>
                        <div className='flex flex-col'>
                          <div className="text-sm text-gray-500 font-bold">Sin solicitudes</div>
                          <div className="text-xs text-gray-400">Aún no has creado una solicitud</div>
                        </div>
                      </div>
                    )}
                  </div>
                  {hasApplication && (
                    <div className="text-right">
                      <div className="text-xs text-gray-500 mt-4">Monto solicitado</div>
                      <div className="text-2xl font-bold text-gray-900">{formatCurrency(amount)}</div>
                    </div>
                  )}
                </div>

                {hasApplication ? (
                  <>
                    <div className="grid grid-cols-2 gap-4 border-t pt-4">
                      <div className='flex justify-between items-center'>
                        <div className="text-xs text-gray-500">Tasa</div>
                        <div className="font-semibold text-gray-800">{requestedRate}%</div>
                      </div>
                      <div className='flex justify-between items-center'>
                        <div className="text-xs text-gray-500">Plazo</div>
                        <div className="font-semibold text-gray-800">{months} meses</div>
                      </div>
                    </div>

                    <div className="mt-6 border-t pt-6">
                      <button className="w-full bg-blue-600 text-white py-2.5 rounded-md font-medium hover:bg-blue-700 transition-colors shadow-md">
                        Ver detalle de la solicitud
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="mt-6 border-t pt-6">
                    <button 
                      onClick={handleNuevaSolicitud}
                      className="w-full bg-blue-600 text-white py-2.5 rounded-md font-medium hover:bg-blue-700 transition-colors shadow-md"
                    >
                      Crear primera solicitud
                    </button>
                  </div>
                )}
              </div>

              {/* === Documentos cargados (Panel Superior Derecho) === */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Documentos cargados</h3>
                {hasApplication ? (
                  <>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border border-gray-200 rounded-lg p-3">
                        <div className='text-sm text-gray-700'>Constancia AFIP</div>
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex items-center justify-between border border-gray-200 rounded-lg p-3">
                        <div className='text-sm text-gray-700'>Último balance</div>
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex items-center justify-between border border-gray-200 rounded-lg p-3 bg-red-50/50">
                        <div className='text-sm text-gray-700'>Comprobante domicilio</div>
                        <AlertTriangle className="w-5 h-5 text-amber-500" />
                      </div>
                    </div>
                    <div className="mt-6">
                      <button className="w-full border border-blue-600 text-blue-600 py-2.5 rounded-md font-medium hover:bg-blue-50 transition-colors">
                        Ver o reemplazar documentos
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <FileSearch className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">No hay documentos cargados</p>
                    <p className="text-gray-400 text-xs mt-1">Los documentos aparecerán aquí cuando crees una solicitud</p>
                  </div>
                )}
              </div>

              {/* === Actividad de la solicitud (Panel Inferior Izquierdo) === */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Actividad de la solicitud</h3>
                {hasApplication ? (
                  <>
                    <ol className="relative border-s border-gray-200 ml-3">
                      <li className="mb-8 ms-6">
                        <span className="absolute flex items-center justify-center w-6 h-6 bg-green-100 rounded-full -start-3 ring-8 ring-white">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </span>
                        <h4 className="font-medium text-gray-900">Solicitud enviada</h4>
                        <p className="text-xs text-gray-500 mt-0.5">12/10/2025</p>
                      </li>
                      <li className="mb-8 ms-6">
                        <span className="absolute flex items-center justify-center w-6 h-6 bg-green-100 rounded-full -start-3 ring-8 ring-white">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        </span>
                        <h4 className="font-medium text-gray-900">Documentos verificados</h4>
                        <p className="text-xs text-gray-500 mt-0.5">15/10/2025</p>
                      </li>
                      <li className="mb-8 ms-6">
                        <span className={`absolute flex items-center justify-center w-6 h-6 ${statusClasses.bg} rounded-full -start-3 ring-8 ring-white`}>
                          <statusData.icon className={`w-4 h-4 ${statusClasses.iconColor}`} />
                        </span>
                        <h4 className={`font-bold ${statusClasses.textColor}`}>{statusData.status}</h4>
                        <p className="text-sm text-gray-700 mt-0.5">{statusData.message}</p>
                      </li>
                      <li className="ms-6">
                        <span className="absolute flex items-center justify-center w-6 h-6 bg-gray-100 rounded-full -start-3 ring-8 ring-white">
                          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                        </span>
                        <h4 className="font-medium text-gray-400">Resultado del análisis</h4>
                        <p className="text-xs text-gray-500 mt-0.5">Pendiente</p>
                      </li>
                    </ol>
                    <div className="mt-8 pt-4 border-t">
                      <button className="w-full bg-blue-600 text-white py-2.5 rounded-md font-medium hover:bg-blue-700 transition-colors shadow-md">
                        Ver detalle de la solicitud
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8">
                    <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm">No hay actividad reciente</p>
                    <p className="text-gray-400 text-xs mt-1">La actividad aparecerá aquí cuando tengas una solicitud</p>
                    <button 
                      onClick={handleNuevaSolicitud}
                      className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 transition-colors text-sm"
                    >
                      Crear solicitud
                    </button>
                  </div>
                )}
              </div>

              {/* === Perfil (Panel Inferior Derecho) === */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Perfil</h3>
                <div className="text-sm text-gray-600 space-y-4">
                  <div><div className="text-xs text-gray-500">Representante legal</div><div className="font-medium text-gray-900">{legalRep}</div></div>
                  <div><div className="text-xs text-gray-500">Cargo</div><div className="font-medium text-gray-900">{repTitle}</div></div>
                  <div><div className="text-xs text-gray-500">Correo</div><div className="font-medium text-blue-600 truncate">{repEmail}</div></div>
                  <div><div className="text-xs text-gray-500">Empresa</div><div className="font-medium text-gray-900">{companyName}</div></div>
                  <div><div className="text-xs text-gray-500">CUIT</div><div className="font-medium text-gray-900">{cuit}</div></div>
                  <div><div className="text-xs text-gray-500">Teléfono</div><div className="font-medium text-gray-900">{phone}</div></div>
                </div>
                <div className="mt-6 border-t pt-6">
                  <button className="w-full border border-gray-300 text-gray-700 py-2.5 rounded-md font-medium hover:bg-gray-100 transition-colors">
                    Editar perfil
                  </button>
                </div>
              </div>
            </div>
          </>
       ) : (
  <div className="bg-white rounded-xl shadow p-6">
    <FormsPage onBackToDashboard={() => {
      setView('dashboard');
      setActiveMainIcon('home');
    }} />
  </div>
)}
      </main>
    </div>
  );
};

export default Dashboard;