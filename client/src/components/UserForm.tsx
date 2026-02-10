// components/UserForm.tsx
import React, { ChangeEvent, FormEvent, useState, useEffect } from "react";
import {
  FormContainer,
  FormField,
  FormSelect,
  FormButton,
} from "./FormComponents";
import { useUserForm, UserFormData } from "../hooks/useUserForm";
import { usePersistedForm } from "../hooks/usePersistedForm";
import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useArgentinaLocations } from "../hooks/useArgentinaLocations";
import { AlertTriangle } from "lucide-react";

interface UserFormProps {
  nextStep: () => void;
  prevStep: () => void;
}

const UserForm: React.FC<UserFormProps> = ({ nextStep, prevStep }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { submitUser, loading, error: serverError } = useUserForm();
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showUpdatePrompt, setShowUpdatePrompt] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Estado inicial para el formulario
  const initialFormData: UserFormData = {
    firstName: "",
    lastName: "",
    dni: "",
    jobTitle: "",
    businessEmail: user?.email || "",
    mobilePhone: "",
    province: "",
    city: "",
    address: ""
  };

  // Usar persisted form para guardar automáticamente en localStorage
  const [formData, setFormData] = usePersistedForm<UserFormData>('user-form-data', initialFormData);
  const [originalData, setOriginalData] = useState<UserFormData>(formData);

  // Detectar si hay cambios no guardados
  const hasUnsavedChanges = JSON.stringify(formData) !== JSON.stringify(originalData);

  // Cuando el usuario cambia, actualizar el businessEmail
  useEffect(() => {
    if (user?.email && formData.businessEmail !== user.email) {
      setFormData(prev => ({
        ...prev,
        businessEmail: user.email
      }));
    }
  }, [user]);

  // Cargar datos existentes del backend al montar el componente
  useEffect(() => {
    const loadExistingData = async () => {
      if (user?.id) {
        try {
          // Aquí podrías cargar datos existentes del backend si los tienes
          // Por ahora usamos solo localStorage
          console.log('✅ Datos cargados desde localStorage:', formData);
          
          // Verificar si ya hay datos guardados (no vacíos)
          const hasData = Object.values(formData).some(value => 
            value && value.toString().trim() !== ''
          );
          
          if (hasData) {
            setIsSubmitted(true);
            setOriginalData(formData);
          }
        } catch (error) {
          console.error('Error cargando datos existentes:', error);
        }
      }
    };

    loadExistingData();
  }, [user]);

  // Usar el hook de ubicaciones
  const {
    getProvincias,
    getCiudadesByProvincia,
    loading: locationsLoading,
  } = useArgentinaLocations();

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationError(null);
  };

  // Validación
  const validateForm = () => {
    const requiredFields = ["firstName", "lastName", "dni", "mobilePhone"];
    const isValid = requiredFields.every(
      (field) =>
        formData[field as keyof UserFormData]?.toString().trim() !== ""
    );

    console.log("✅ Validación formulario usuario:", { isValid, data: formData });
    return isValid;
  };

  // Guardar/Actualizar datos en el backend
  const saveUserData = async (): Promise<boolean> => {
    console.log("💾 Guardando datos del usuario...");

    if (!validateForm()) {
      setValidationError(
        "Por favor completá los campos obligatorios: Nombre, Apellido, DNI y Teléfono."
      );
      return false;
    }

    try {
      if (!user?.id) {
        throw new Error('No hay usuario autenticado');
      }

      console.log("📤 Enviando datos al backend:", formData);
      await submitUser(user.id, formData);
      
      // Actualizar estado después de guardar exitosamente
      setIsSubmitted(true);
      setOriginalData(formData);
      
      console.log("✅ Datos guardados exitosamente");
      return true;
    } catch (err: any) {
      console.error("❌ Error al guardar:", err);
      setValidationError(
        err.message || "Ocurrió un error al guardar los datos. Intentá nuevamente."
      );
      return false;
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("🎯 Submit del formulario usuario...");

    // Si ya fue enviado y hay cambios, mostrar prompt de actualización
    if (isSubmitted && hasUnsavedChanges) {
      setShowUpdatePrompt(true);
      return;
    }

    // Guardar datos
    const success = await saveUserData();

    if (success) {
      console.log("➡️ Avanzando al siguiente paso...");
      nextStep();
    }
  };

  const handleConfirmUpdate = async () => {
    const success = await saveUserData();
    if (success) {
      setShowUpdatePrompt(false);
      nextStep();
    }
  };

  const handleCancelUpdate = () => {
    setShowUpdatePrompt(false);
    // Revertir cambios a los datos originales
    setFormData(originalData);
  };

  const handleSaveAndExit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    console.log("💾 Guardar y salir...");

    if (hasUnsavedChanges) {
      const success = await saveUserData();
      if (success) {
        navigate("/");
      }
    } else {
      // Si no hay cambios, simplemente salir
      navigate("/");
    }
  };

  const handleClearForm = () => {
    setFormData(initialFormData);
    setOriginalData(initialFormData);
    setIsSubmitted(false);
    localStorage.removeItem('user-form-data');
  };

  // Debug: mostrar el estado actual
  useEffect(() => {
    console.log("📊 Estado actual del formulario usuario:", {
      formData,
      isSubmitted,
      hasUnsavedChanges,
      loading
    });
  }, [formData, isSubmitted, hasUnsavedChanges, loading]);

  // Obtener provincias y ciudades
  const provinciaOptions = getProvincias();
  const ciudadOptions = formData.province
    ? getCiudadesByProvincia(formData.province)
    : [];

  return (
   <>
      <FormContainer
        title="Datos del usuario"
        subtitle={isSubmitted ? "Actualizá tus datos" : "Completá tus datos"}
        description={isSubmitted 
          ? "Podés modificar cualquier información que necesites actualizar."
          : "Esta información nos permite confirmar quién está autorizado para gestionar la solicitud."
        }
        onSubmit={handleSubmit}
      >
        {/* Indicador de datos guardados y cambios */}
        {isSubmitted && (
          <div className={`mb-4 p-3 border rounded-lg ${
            hasUnsavedChanges 
              ? 'bg-yellow-50 border-yellow-200' 
              : 'bg-green-50 border-green-200'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <span className={hasUnsavedChanges ? 'text-yellow-600' : 'text-green-600'}>
                  {hasUnsavedChanges ? '⚠️' : ''}
                </span>
                <p className={`ml-2 text-sm ${
                  hasUnsavedChanges ? 'text-yellow-700' : 'text-green-700'
                }`}>
                  {hasUnsavedChanges 
                    ? 'Tienes cambios sin guardar. Presiona "Actualizar" para guardar.'
                    : 'Completa y actualiza tu información.'
                  }
                </p>
              </div>
              <button
                type="button"
                onClick={handleClearForm}
                className="text-sm text-gray-500 hover:text-gray-700 underline"
              >
                Limpiar formulario
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <FormField
              label="Nombre"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              placeholder="Ej: Juan"
            />
            <small className="text-gray-400 text-xs">
              Nombre de la persona autorizada a representar a la empresa.
            </small>
          </div>
          <div>
            <FormField
              label="Apellido *"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Ej: Pérez"
            />
            <small className="text-gray-400 text-xs">
              Apellido de la persona autorizada a representar a la empresa.
            </small>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <FormField
              label="CUIL"
              name="dni"
              value={formData.dni}
              onChange={handleChange}
              placeholder="Ej: 40123456"
            />
            <small className="text-gray-400 text-xs">
              Solo números, sin guiones ni espacios.
            </small>
          </div>

          <div>
            <FormField
              label="Cargo"
              name="jobTitle"
              value={formData.jobTitle}
              onChange={handleChange}
              placeholder="Ej: Project Manager"
            />
            <small className="text-gray-400 text-xs">
              Cargo oficial en la empresa.
            </small>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <FormField
              label="Email laboral"
              name="businessEmail"
              type="email"
              value={formData.businessEmail}
              onChange={handleChange}
              placeholder="correo@empresa.com"
            />
            <small className="text-gray-400 text-xs">
              Usá un correo laboral de la empresa.
            </small>
          </div>

          <div>
            <FormField
              label="Teléfono *"
              name="mobilePhone"
              value={formData.mobilePhone}
              onChange={handleChange}
              placeholder="+54 9 351 1234567"
            />
            <small className="text-gray-400 text-xs">
              Número fijo o celular de la persona autorizada.
            </small>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <FormSelect
              label="Provincia"
              name="province"
              value={formData.province}
              onChange={handleChange}
              options={provinciaOptions}
              disabled={locationsLoading}
            />
            <small className="text-gray-400 text-xs">
              {locationsLoading
                ? "Cargando provincias..."
                : "Seleccioná la provincia donde reside el representante legal."}
            </small>
          </div>
          <div>
            <FormSelect
              label="Ciudad / Localidad"
              name="city"
              value={formData.city}
              onChange={handleChange}
              options={ciudadOptions}
              disabled={!formData.province || locationsLoading}
            />
            <small className="text-gray-400 text-xs">
              Ciudad donde reside el representante legal.
            </small>
          </div>
        </div>

        <div>
          <FormField
            label="Dirección"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Ej: Av. Colón 1456"
          />
          <small className="text-gray-400 text-xs">
            Dirección personal completa del representante legal.
          </small>
        </div>

        {(validationError || serverError) && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
            <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 stroke-current" />
            <div>
              <p className="text-red-800 font-medium">Oops!</p>
              <p className="text-red-700 text-sm mt-1">
                {validationError || serverError}
              </p>
            </div>
          </div>
        )}
{/* 
        <div className="mt-4 text-gray-600 text-sm">
          {isSubmitted ? (
            <p>
              ✅ Información guardada. Podés actualizar los datos si es
              necesario.
            </p>
          ) : (
            <p>
              Los datos se guardan automáticamente mientras completás el
              formulario.
            </p>
          )}
        </div> */}

        <div className="flex justify-between mt-6">
          <div className="flex gap-4">
            {/* Botón Volver */}
            <button
              type="button"
              className="bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg py-2 px-4 font-medium transition"
              onClick={prevStep}
            >
              Volver
            </button>

            {/* Botón Guardar y Salir */}
            <button
              type="button"
              onClick={handleSaveAndExit}
              disabled={loading}
              className={`rounded-lg py-2 px-6 font-medium transition ${
                loading
                  ? "bg-gray-400 text-white cursor-not-allowed"
                  : "bg-gray-600 hover:bg-gray-700 text-white"
              }`}
            >
              {loading ? "Guardando..." : "Guardar y salir"}
            </button>
          </div>

          {/* Botón Continuar/Actualizar */}
          <FormButton
            text={
              loading
                ? "Guardando..."
                : hasUnsavedChanges && isSubmitted
                ? "Actualizar"
                : "Continuar"
            }
            disabled={loading}
          />
        </div>
      </FormContainer>

      {/* Modal de confirmación para actualizar */}
      {showUpdatePrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">
              ¿Actualizar información?
            </h3>
            <p className="text-gray-600 mb-4">
              Has modificado algunos campos. ¿Querés actualizar la información
              antes de continuar?
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={handleCancelUpdate}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmUpdate}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:bg-blue-400"
              >
                {loading ? "Actualizando..." : "Sí, actualizar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserForm;