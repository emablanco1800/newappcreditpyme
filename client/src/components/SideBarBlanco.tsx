// components/SidebarBlanco.tsx
import {
  ClipboardList,
  Folder,
  CreditCard,
  Briefcase as DetailsIcon,
} from 'lucide-react';
import clickcreditLogo from '../assets/images/clickcredit.png';

type Panel = 'solicitud' | 'detalles' | 'documentacion' | 'pagos' | '';

interface SidebarBlancoProps {
  activePanel: Panel;
  onPanelClick: (panelName: Panel) => void;
  onSolicitudClick: () => void;
  isOpen?: boolean;
}

export const SidebarBlanco = ({ 
  activePanel, 
  onPanelClick, 
  onSolicitudClick,
  isOpen = true 
}: SidebarBlancoProps) => {
  const getButtonClasses = (panelName: Panel) => {
    const isActive = activePanel === panelName;
    return `flex items-center gap-3 p-3 rounded-lg font-medium transition-colors ${
      isActive
        ? 'text-white font-semibold bg-blue-600 shadow-md'
        : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
    }`;
  };

  const handleSolicitudClick = () => {
    onSolicitudClick();
  };

  const handleDetallesClick = () => {
    onPanelClick('detalles');
  };

  const handleDocumentacionClick = () => {
    onPanelClick('documentacion');
  };

  const handlePagosClick = () => {
    onPanelClick('pagos');
  };

  if (!isOpen) return null;

  return (
    <div className="w-52 pt-6 bg-[rgba(36,98,255,0.1)] flex flex-col border border-(--color-primary) h-full">
      <div className='flex justify-center pt-8 pb-4'>
        <img src={clickcreditLogo} alt="ClickCredit" className="h-9 w-auto" />
      </div>

      <nav className="flex flex-col p-4 space-y-2 mt-2">
        <button
          className={getButtonClasses('solicitud')}
          onClick={handleSolicitudClick}
        >
          <ClipboardList className="w-5 h-5" />
          Solicitud
        </button>

        <button
          className={getButtonClasses('detalles')}
          onClick={handleDetallesClick}
        >
          <DetailsIcon className="w-5 h-5 text-gray-600" />
          Detalles
        </button>

        <button
          className={getButtonClasses('documentacion')}
          onClick={handleDocumentacionClick}
        >
          <Folder className="w-5 h-5 text-gray-600" />
          Documentación
        </button>

        <button
          className={getButtonClasses('pagos')}
          onClick={handlePagosClick}
        >
          <CreditCard className="w-5 h-5 text-gray-600" />
          Pagos
        </button>
      </nav>
    </div>
  );
};