import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Contenido principal */}
      <main className="flex-1">
        {children}
      </main>
      
      {/* Footer responsive */}
      <footer className="bg-white border-t py-4 md:py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-gray-600 text-sm sm:text-base">
              © 2025 ClickCredit. Todos los derechos reservados.
            </p>
            {/* Texto adicional que aparece en TODAS las pantallas */}
            <p className="text-gray-500 text-xs mt-2">
              Tu solución confiable para créditos rápidos y seguros
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;