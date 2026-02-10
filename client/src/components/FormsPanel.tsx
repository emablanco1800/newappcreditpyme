// FormsPanel.tsx - VERSIÓN CORREGIDA Y ORGANIZADA
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { fileService, CreditApplicationResponse, UpdateCreditApplicationData } from '../api/creditApplicationService';
import { signatureService } from '../api/signatureService';
import { useAuth } from '../hooks/useAuth'; 

import { LockKeyhole } from "lucide-react";

interface FormsPanelProps {
  prevStep: () => void;
}

// ==================== COMPONENTES ====================

// -------------------- SIGNATURE PAD --------------------
interface SignaturePadProps {
  onChange: (signature: string) => void;
}

const SignaturePad: React.FC<SignaturePadProps> = ({ onChange }) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const startDrawing = (e: React.MouseEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#000';
    ctx.lineCap = 'round';
  };

  const draw = (e: React.MouseEvent) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const endDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const dataUrl = canvas.toDataURL();
    onChange(dataUrl);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange('');
  };

  return (
    <div className=" border-gray-300 rounded-lg p-4 w-110">
      <p className="text-sm text-gray-600 mb-2"></p>
      <canvas
        ref={canvasRef}
        width={400}
        height={200}
        className="border border-gray-200 rounded cursor-crosshair w-full bg-white"
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={endDrawing}
        onMouseLeave={endDrawing}
      />
      <button
        type="button"
        onClick={clearSignature}
        className="mt-2 text-sm text-red-600 hover:text-red-800"
      >
        Limpiar firma
      </button>
      <div className=' text-gray-400 text-xs w-full flex'>

      <p className='flex items-center justify-center gap-1 '><LockKeyhole size={16}/>Tu firma digital tiene validez legal según la Ley 25.506.</p>
      </div>

    </div>
  );
};

// -------------------- CARD COMPONENT --------------------
interface CardProps {
  title: string;
  link: string;
}

const Card: React.FC<CardProps> = ({ title, link }) => (
  <div className="bg-white rounded-lg shadow p-5 hover:shadow-md transition-shadow flex justify-between items-center">
    <div className="flex items-center gap-2">
      <svg width="23" height="23" viewBox="0 0 23 23" fill="none">
        <path d="M9.77083 16.5958L17.7917 8.575L16.2458 7.02917L9.77083 13.5042L6.50417 10.2375L4.95833 11.7833L9.77083 16.5958ZM11.375 22.75C9.80175 22.75 8.32329 22.4509 6.93962 21.8528C5.55615 21.2545 4.35264 20.4427 3.32908 19.4174C2.30553 18.3919 1.49479 17.188 0.896875 15.8057C0.298958 14.4236 0 12.9467 0 11.375C0 9.80175 0.299056 8.32329 0.897167 6.93962C1.49547 5.55615 2.30728 4.35264 3.33258 3.32908C4.35808 2.30553 5.56199 1.49479 6.94429 0.896875C8.3264 0.298958 9.80331 0 11.375 0C12.9482 0 14.4267 0.299056 15.8104 0.897167C17.1938 1.49547 18.3974 2.30728 19.4209 3.33258C20.4445 4.35808 21.2552 5.56199 21.8531 6.94429C22.451 8.3264 22.75 9.80331 22.75 11.375C22.75 12.9482 22.4509 14.4267 21.8528 15.8104C21.2545 17.1938 20.4427 18.3974 19.4174 19.4209C18.3919 20.4445 17.188 21.2552 15.8057 21.8531C14.4236 22.451 12.9467 22.75 11.375 22.75ZM11.375 20.5625C13.9319 20.5625 16.1024 19.6705 17.8865 17.8865C19.6705 16.1024 20.5625 13.9319 20.5625 11.375C20.5625 8.81806 19.6705 6.64757 17.8865 4.86354C16.1024 3.07951 13.9319 2.1875 11.375 2.1875C8.81806 2.1875 6.64757 3.07951 4.86354 4.86354C3.07951 6.64757 2.1875 8.81806 2.1875 11.375C2.1875 13.9319 3.07951 16.1024 4.86354 17.8865C6.64757 19.6705 8.81806 20.5625 11.375 20.5625Z" fill="#4ADE80"/>
      </svg>
      <h3 className="text-xl font-semibold text-gray-700">{title}</h3>
    </div>
    <Link to={link} className="text-blue-700 underline hover:text-blue-900">
      Editar
    </Link>
  </div>
);

// ==================== COMPONENTE PRINCIPAL ====================

const FormsPanel: React.FC<FormsPanelProps> = ({ prevStep }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Estados
  const [isLoading, setIsLoading] = useState(false);
  const [signature, setSignature] = useState<string>('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [simulationData, setSimulationData] = useState<any>(null);
  const [currentApplication, setCurrentApplication] = useState<CreditApplicationResponse | null>(null);

  const userId = user?.id;

  // Datos estáticos
  const cards = [
    { title: "Datos de la empresa", link: "/form-company" },
    { title: "Representante legal", link: "/form-owners" },
    { title: "Solicitud de crédito", link: "/form-credit" },
  ];

  // ==================== EFECTOS ====================

  useEffect(() => {
    console.log('🔍 Cargando datos del simulador y aplicación existente...');
    
    // 1. Cargar datos del simulador
    const savedSimulation = localStorage.getItem('creditSimulation');
    console.log('📦 Datos en localStorage:', savedSimulation);
    
    if (savedSimulation) {
      try {
        const parsedData = JSON.parse(savedSimulation);
        console.log('✅ Datos parseados:', parsedData);
        setSimulationData(parsedData);
      } catch (error) {
        console.error('❌ Error parseando datos:', error);
        setError('Error en formato de datos.');
      }
    } else {
      console.log('❌ No hay datos en localStorage');
      setError('No hay datos de simulación. Por favor, completa la simulación primero.');
    }

    // 2. Buscar la aplicación existente del usuario
    const getLatestApplication = async () => {
      if (user?.id) {
        try {
          console.log('🔍 Buscando aplicaciones existentes para usuario:', user.id);
          const applications = await fileService.getUserApplications(user.id);
          console.log('📋 Aplicaciones encontradas:', applications.length);
          
          if (applications.length > 0) {
            // ✅ CORREGIDO: Ordenar por fecha (corregido el error TypeScript)
            const latestApp = applications.sort((a, b) => 
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            )[0];
            console.log('✅ Aplicación más reciente:', latestApp.id);
            setCurrentApplication(latestApp);
          } else {
            console.log('❌ No se encontraron aplicaciones existentes');
            setError('No se encontró una solicitud de crédito existente. Por favor, completa los pasos anteriores.');
          }
        } catch (error) {
          console.error('❌ Error obteniendo aplicación:', error);
          setError('Error al cargar la solicitud existente.');
        }
      }
    };

    getLatestApplication();
  }, [user]);

  // ==================== FUNCIONES PRINCIPALES ====================

  const updateExistingApplication = async (): Promise<void> => {
    if (!currentApplication) {
      throw new Error('No hay una solicitud de crédito para actualizar.');
    }

    // ✅ VALIDAR datos del simulationData
    if (!simulationData || isNaN(simulationData.amount) || simulationData.amount <= 0) {
      throw new Error('Monto del crédito inválido. Por favor, completa la simulación nuevamente.');
    }

    // 1. Preparar datos de actualización
    const updateData: UpdateCreditApplicationData = {
      purpose: `Crédito para capital de trabajo - ${simulationData.months} meses - Cuota: $${Math.round(simulationData.monthlyPayment).toLocaleString()}/mes`,
      amount: Number(simulationData.amount),
      months: Number(simulationData.months),
      monthlyPayment: Number(simulationData.monthlyPayment),
      status: 'PENDING'
    };

    console.log('🔄 Actualizando aplicación existente:', {
      applicationId: currentApplication.id,
      updateData: updateData
    });

      console.log('🔄 DATOS COMPLETOS PARA ACTUALIZAR:', {
    applicationId: currentApplication.id,
    updateData: updateData,
    tipos: {
      amount: typeof updateData.amount,
      months: typeof updateData.months,
      monthlyPayment: typeof updateData.monthlyPayment
    },
    valores: {
      amount: updateData.amount,
      months: updateData.months,
      monthlyPayment: updateData.monthlyPayment
    }
  });

    
    // 2. Actualizar la aplicación
    console.log('📝 Llamando a fileService.updateCreditApplication...');
    const updatedApplication = await fileService.updateCreditApplication(
      currentApplication.id, 
      updateData
    );
    console.log('✅ Aplicación actualizada:', updatedApplication);

    // 3. Verificar si ya tiene firma
    console.log('🔍 Verificando si la aplicación ya tiene firma...');
    try {
      const app = await fileService.getApplicationById(currentApplication.id);
      if (app.signature) {
        throw new Error('Esta aplicación ya tiene una firma registrada.');
      }
      console.log('✅ Aplicación no tiene firma, procediendo...');
    } catch (verifyError) {
      console.log('⚠️ No se pudo verificar la firma:', verifyError);
    }

    // 4. Guardar la firma
    console.log('📤 Guardando firma...');
    const result = await signatureService.createSignature({
      userId: userId!,
      applicationId: currentApplication.id,
      signatureData: signature
    });

    console.log('✅ Firma guardada:', result);
    
    // 5. Éxito
    console.log('🎉 Proceso de actualización completado exitosamente');
    localStorage.removeItem('creditSimulation');
    setShowSuccessModal(true);
  };

  const handleFinish = async () => {
    // Validaciones básicas
    if (!signature) {
      setError('⚠️ Debes firmar antes de finalizar.');
      return;
    }

    if (!consentAccepted) {
      setError('⚠️ Debes aceptar los términos y condiciones.');
      return;
    }

    if (!userId) {
      setError('⚠️ Debes iniciar sesión para continuar.');
      return;
    }

    if (!simulationData) {
      setError('⚠️ No hay datos de simulación.');
      return;
    }

    if (!currentApplication) {
      setError('⚠️ No se encontró una solicitud de crédito existente. Por favor, completa los pasos anteriores.');
      return;
    }

    if (!simulationData.amount || isNaN(simulationData.amount) || simulationData.amount <= 0) {
      setError('⚠️ Monto del crédito inválido. Por favor, completa la simulación nuevamente.');
      return;
    }

    console.log('🎯 Iniciando proceso de ACTUALIZACIÓN...');
    setIsLoading(true);
    setError(null);

    try {
      await updateExistingApplication();
    } catch (err: any) {
      console.error('❌ ERROR CAPTURADO:', err);
      
      let errorMessage = 'Error al procesar la solicitud.';
      
      if (err.message.includes('Monto del crédito inválido') || err.message.includes('Monto inválido')) {
        errorMessage = err.message;
      } else if (err.message === 'TIMEOUT: La solicitud tardó demasiado tiempo') {
        errorMessage = 'La solicitud tardó demasiado tiempo. Por favor, intenta nuevamente.';
      } else if (err.code === 'NETWORK_ERROR' || err.message?.includes('Network Error')) {
        errorMessage = 'Error de conexión. Verifica tu internet e intenta nuevamente.';
      } else if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorMessage = 'La solicitud tardó demasiado tiempo. Por favor, intenta nuevamente.';
      } else if (err.response?.status === 500) {
        errorMessage = 'Error del servidor. Por favor, intenta más tarde.';
      } else {
        errorMessage = err.response?.data?.message || err.message || 'Error al procesar la solicitud.';
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // ==================== RENDER ====================

  return (
    <div className="w-full bg-gray-50 p-8 rounded-2xl shadow-sm">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">
        Consentimiento y firma electrónica
      </h2>

      {/* Debug info */}
      {/* {process.env.NODE_ENV === 'development' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <p className="text-sm text-blue-800">
            <strong>Estado actual:</strong><br />
            • Usuario: {userId ? '✅ Autenticado' : '❌ No autenticado'}<br />
            • Aplicación: {currentApplication ? `✅ ${currentApplication.id}` : '❌ No encontrada'}<br />
            • Datos simulación: {simulationData ? '✅ Cargados' : '❌ Faltan'}<br />
            • Firma: {signature ? '✅ Completada' : '❌ Pendiente'}<br />
            • Consentimiento: {consentAccepted ? '✅ Aceptado' : '❌ Pendiente'}
          </p>
          {simulationData && (
            <p className="text-sm text-green-800 mt-2">
              <strong>Datos a actualizar:</strong> ${simulationData.amount?.toLocaleString()} - {simulationData.months} meses - ${Math.round(simulationData.monthlyPayment)?.toLocaleString()}/mes
            </p>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
          <div>
            <p className="text-red-800 font-medium">Error</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        </div>
      )} */}

      <div className="mb-8">
        <h3 className="text-lg font-medium text-gray-700 mb-2">
          Revisá y confirmá tu solicitud
        </h3>
        <p className="text-gray-600 max-w-2xl">
          Verificá que los datos sean correctos antes de firmar.
        </p>
      </div>

      <div className="flex flex-col gap-2 mb-6">
        {cards.map((card, index) => (
          <Card key={index} title={card.title} link={card.link} />
        ))}
      </div>

      <label className="flex items-center space-x-2 mb-6 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={consentAccepted}
          onChange={(e) => setConsentAccepted(e.target.checked)}
          className="h-5 w-5 accent-blue-600 rounded border-gray-300 cursor-pointer"
        />
        <span className="text-gray-700 text-sm">
          Acepto los términos y autorizo el envío de mi solicitud.
        </span>
      </label>

      <div className="bg-white rounded-2xl shadow p-6 w-full mx-auto text-center flex flex-col items-center">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Firma digital</h3>

        <SignaturePad onChange={setSignature} />

        {signature && (
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">Vista previa de tu firma:</p>
            <img 
              src={signature} 
              alt="Firma digital" 
              className="mx-auto border rounded-lg max-w-48 max-h-32 object-contain"
            />
          </div>
        )}

      </div>
        <div className="flex justify-between mt-6">
          <button
            type="button"
            onClick={prevStep}
            disabled={isLoading}
            className="bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg py-2 px-4 font-medium disabled:opacity-50 transition-colors"
          >
            Volver
          </button>
          
          {isLoading ? (
            <div className="flex gap-2">
              <button
                onClick={() => {
                  console.log('🛑 Cancelando proceso...');
                  setIsLoading(false);
                }}
                className="bg-red-500 hover:bg-red-600 text-white rounded-lg py-2 px-4 font-medium transition-colors"
              >
                Cancelar
              </button>
              <div className="bg-blue-600 text-white rounded-lg py-2 px-6 font-medium flex items-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Enviando...
              </div>
            </div>
          ) : (
            <button
              onClick={handleFinish}
              disabled={!signature || !consentAccepted || !simulationData || !currentApplication}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg py-2 px-6 font-medium transition-colors disabled:cursor-not-allowed"
            >
              Finalizar solicitud
            </button>
          )}
        </div>

      {/* Modal de éxito */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-gray-800 mb-4">
              ¡Solicitud Completada!
            </h3>
            
            <p className="text-gray-600 mb-6">
              Tu solicitud de crédito ha sido enviada exitosamente.
            </p>

            <button
              onClick={() => {
  window.location.href = '/home';
}}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Ir al inicio
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormsPanel;