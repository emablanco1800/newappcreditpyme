// components/SidebarAzul.tsx
import {
  Home,
  Bell,
  FileText,
  HelpCircle,
  Receipt,
} from 'lucide-react';


type MainIcon = 'home' | 'receipt' | 'bell' | 'filetext';

interface SidebarAzulProps {
  activeMainIcon: MainIcon;
  onMainIconClick: (iconName: MainIcon) => void;
  isSecondIconActive?: boolean;
}

export const SidebarAzul = ({ 
  activeMainIcon, 
  onMainIconClick, 
  isSecondIconActive = false 
}: SidebarAzulProps) => {
  const getMainIconClasses = (iconName: MainIcon) => {
    const isActive = activeMainIcon === iconName;
    return `p-3 rounded-lg text-white hover:bg-blue-500/80 ${isActive ? 'bg-blue-500' : ''}`;
  };

  return (
    <aside className="w-20 bg-blue-600 flex flex-col items-center pt-30 space-y-6">
      <nav className="flex-1 flex flex-col items-center space-y-4 mt-4">
        <button
          onClick={() => onMainIconClick('home')}
          className={getMainIconClasses('home')}
        >
          <Home className="w-5 h-5" />
        </button>

        <button
          onClick={() => onMainIconClick('receipt')}
          className={getMainIconClasses('receipt')}
        >
          <Receipt className="w-5 h-5" />
        </button>

        <button
          onClick={() => onMainIconClick('bell')}
          className={getMainIconClasses('bell')}
        >
          <Bell className="w-5 h-5" />
        </button>

        <button
          onClick={() => onMainIconClick('filetext')}
          className={getMainIconClasses('filetext')}
        >
          <FileText className="w-5 h-5" />
        </button>
      </nav>
      
      <div className="mt-auto mb-4">
        <button className="p-3 rounded-lg text-white hover:bg-blue-500/80">
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>
    </aside>
  );
};