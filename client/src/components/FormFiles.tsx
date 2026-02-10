// src/components/FormFiles.tsx
import React, { useState, ChangeEvent, FormEvent, useEffect } from "react";
import { FormContainer, FormFileUpload, FormButton } from "./FormComponents";
import { fileService, CreditApplicationData } from "../api/creditApplicationService";
import { useAuth } from "../hooks/useAuth";
import { usePersistedFiles } from "../hooks/usePersistedFiles";
import { AlertTriangle, CheckCircle } from "lucide-react";

interface FormFilesProps {
  prevStep: () => void;
  nextStep: () => void;
}

const FormFiles: React.FC<FormFilesProps> = ({ prevStep, nextStep }) => {
  const { user } = useAuth();

  // Usar el hook de persistencia para archivos - ✅ USAR EL ESTADO DEL HOOK
  const { 
    files, 
    fileNames, 
    setFile, 
    clearFiles, 
    allFilesSelected,
    isAlreadySubmitted,  // ✅ del hook (persistente)
    markAsSubmitted,     // ✅ función del hook
    resetSubmission      // ✅ función del hook
  } = usePersistedFiles('credit-application-files');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showValidation, setShowValidation] = useState(false);


  // Datos fijos para la solicitud
  const applicationData = {
    userId: user?.id || '',
    purpose: "Compra de equipamiento",
    amount: 15000,
    status: "PENDING"
  };

  // Verificar si el usuario ya tiene solicitudes existentes

useEffect(() => {
  const checkExistingApplications = async () => {
    if (user?.id) {
      try {
        const existingApps = await fileService.getUserApplications(user.id);
        const hasApplications = existingApps.length > 0;
        
        // Solo marcar como enviado si hay aplicaciones existentes
        if (hasApplications && !isAlreadySubmitted) {
          markAsSubmitted();
        }
      } catch (error) {
        console.error('Error checking existing applications:', error);
      }
    }
  };

  checkExistingApplications();
}, [user, isAlreadySubmitted, markAsSubmitted]);
  const handleFileChange = (field: keyof typeof files) => 
    (e: ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
        setFile(field, e.target.files[0]);
        setError(null);
        // Si estaba marcado como enviado, quitar el estado
        if (isAlreadySubmitted) {
          resetSubmission(); // ✅ usar función del hook
        }
      }
    };

const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  console.log('🔍 DEBUG handleSubmit:', {
    isAlreadySubmitted,
    allFilesSelected,
    files: {
      creditReport: !!files.creditReport,
      secureAsset: !!files.secureAsset, 
      proofOfIncome: !!files.proofOfIncome
    }
  });
  
  // ✅ SI YA SE ENVIÓ ANTES, SOLO AVANZAR
  if (isAlreadySubmitted) {
    console.log('✅ Ya enviado, avanzando al siguiente paso...');
    nextStep();
    return;
  }

  setShowValidation(true);

  if (!user?.id) {
    setError('Debes iniciar sesión para completar la solicitud.');
    return;
  }

  // Validar que todos los archivos estén presentes
  if (!allFilesSelected) {
    setError('Por favor seleccioná todos los archivos requeridos antes de continuar.');
    return;
  }

  setIsLoading(true);
  setError(null);

  try {
    const creditApplicationData: CreditApplicationData = {
      ...applicationData,
      creditReport: files.creditReport!,
      secureAsset: files.secureAsset!,
      proofOfIncome: files.proofOfIncome!,
    };

    console.log('📤 Enviando solicitud para usuario:', user.id);

    const result = await fileService.createCreditApplicationWithFiles(creditApplicationData);
    
    console.log('✅ Solicitud creada:', result);
    
 // Guardar el ID de la aplicación para referencia futura
localStorage.setItem('currentApplicationId', result.id);

// Marcar como ya enviado
markAsSubmitted();
    setShowValidation(false);

    // ✅ AVANZAR AL SIGUIENTE PASO
    nextStep();

  } catch (err: any) {
    console.error('❌ Error:', err);
    
    // Si el error es que ya existe, marcar como enviado y avanzar
    if (err.response?.status === 409 || 
        err.response?.data?.message?.includes('ya existe') ||
        err.response?.data?.message?.includes('duplicad')) {
      console.log('ℹ️  La solicitud ya existe, avanzando...');
      markAsSubmitted();
      nextStep();
    } else {
      setError(err.response?.data?.message || 'Error al crear la solicitud');
    }
  } finally {
    setIsLoading(false);
  }
};

  const handleClearAll = () => {
    clearFiles(); // ✅ Esto ya incluye resetSubmission()
    setError(null);
    setShowValidation(false);
  };

  // ... resto del componente igual

  // const handleContinueWithoutSubmit = () => {
  //   // Si ya está enviado o tiene archivos cargados, avanzar directamente
  //   if (isAlreadySubmitted || allFilesSelected) {
  //     nextStep();
  //   }
  // };

  //si no hay usuario, mostramos mensaje y salimos
  if (!user) {
    return (
      <div className="p-6 text-center text-gray-700">
        <p>⚠️ Debes iniciar sesión para completar la solicitud de crédito.</p>
      </div>
    );
  }

  return (
    <FormContainer 
      title="Documentación de la Empresa" 
      subtitle={isAlreadySubmitted ? "Documentación completada" : "Completá tu documentación"}
      description={
        isAlreadySubmitted 
          ? "Tu documentación ya fue enviada. Podés avanzar al siguiente paso o modificar los archivos si es necesario."
          : "Subí los documentos requeridos para completar tu solicitud de crédito."
      }
      onSubmit={handleSubmit}
    >
      {/* Indicador de ya enviado */}
      {/* {isAlreadySubmitted && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
            <div>
              <p className="text-green-800 font-medium">✅ Documentación enviada</p>
              <p className="text-green-700 text-sm mt-1">
                Tu solicitud ya fue procesada. Podés avanzar al siguiente paso.
              </p>
            </div>
          </div>
        </div>
      )} */}

      {/* Mensaje de error general */}
      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 stroke-current" />
          <div>
            <p className="text-red-800 font-medium">Oops!</p>
            <p className="text-red-700 text-sm mt-1">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Mensaje de validación de archivos faltantes */}
      {showValidation && !allFilesSelected && !isAlreadySubmitted && (
        <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <AlertTriangle className="w-5 h-5 text-yellow-600" />
          <div>
            <p className="text-yellow-800 font-medium">Archivos pendientes</p>
            <p className="text-yellow-700 text-sm mt-1">
              Completá todos los documentos requeridos para continuar.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 mt-6">
        <FormFileUpload
          title="Reporte Crediticio"
          description="Subí el reporte crediticio o historial financiero de la empresa."
          name="creditReport"
          onChange={handleFileChange('creditReport')}
          accept=".pdf,.jpg,.jpeg,.png"
          required={!isAlreadySubmitted} // No requerido si ya está enviado
          hasError={showValidation && !files.creditReport && !isAlreadySubmitted}
          currentFile={fileNames.creditReport}
        />

        <FormFileUpload
          title="Garantías o Activos"
          description="Subí documentación de activos o garantías que respalden la solicitud."
          name="secureAsset"
          onChange={handleFileChange('secureAsset')}
          accept=".pdf,.jpg,.jpeg,.png"
          required={!isAlreadySubmitted}
          hasError={showValidation && !files.secureAsset && !isAlreadySubmitted}
          currentFile={fileNames.secureAsset}
        />

        <FormFileUpload
          title="Comprobantes de Ingresos"
          description="Subí los comprobantes de ingresos y estados financieros recientes."
          name="proofOfIncome"
          onChange={handleFileChange('proofOfIncome')}
          accept=".pdf,.jpg,.jpeg,.png"
          required={!isAlreadySubmitted}
          hasError={showValidation && !files.proofOfIncome && !isAlreadySubmitted}
          currentFile={fileNames.proofOfIncome}
        />
      </div>

      {/* Indicador de progreso */}
      {/* <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-medium text-blue-800">
            {isAlreadySubmitted ? 'Estado de documentación' : 'Progreso de documentación'}
          </p>
          <span className="text-sm text-blue-600">
            {isAlreadySubmitted ? 'Completado' : `${Object.values(files).filter(Boolean).length} de 3 archivos`}
          </span>
        </div>
        <div className="w-full bg-blue-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              isAlreadySubmitted ? 'bg-green-600 w-full' : 'bg-blue-600'
            }`}
            style={{ 
              width: isAlreadySubmitted ? '100%' : `${(Object.values(files).filter(Boolean).length / 3) * 100}%` 
            }}
          ></div>
        </div>

        <p className="text-xs text-blue-700 mt-2">
          {isAlreadySubmitted 
            ? '✅ Tu documentación está completa y fue enviada exitosamente.'
            : 'Los archivos se guardan automáticamente. Podés volver a este paso y encontrarás tus documentos cargados.'
          }
        </p>
      </div> */}

      <div className="flex justify-between mt-6">
        <button 
          type="button" 
          onClick={prevStep} 
          disabled={isLoading}
          className="bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg py-2 px-4 font-medium disabled:opacity-50 transition-colors"
        >
          Volver
        </button>
        
        <div className="flex gap-3">
          {Object.values(files).some(file => file !== null) && !isAlreadySubmitted && (
            <button 
              type="button" 
              onClick={handleClearAll}
              disabled={isLoading}
              className="bg-gray-500 hover:bg-gray-600 text-white rounded-lg py-2 px-4 font-medium disabled:opacity-50 transition-colors"
            >
              Limpiar todo
            </button>
          )}
          
          <FormButton 
            text={
              isLoading ? "Enviando..." : 
              isAlreadySubmitted ? "Continuar" :
              allFilesSelected ? "Enviar Solicitud" : "Continuar"
            } 
            type="submit" 
            disabled={isLoading}
          />
        </div>
      </div>
    </FormContainer>
  );
};

export default FormFiles;