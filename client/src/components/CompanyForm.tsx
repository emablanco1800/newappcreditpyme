// components/CompanyForm.tsx
import React, {
  ChangeEvent,
  FormEvent,
  useState,
  useContext,
  useEffect,
} from "react";
import {
  FormContainer,
  FormField,
  FormSelect,
  FormButton,
} from "./FormComponents";
import { useCompanyForm } from "../hooks/useCompanyForm";
import { useArgentinaLocations } from "../hooks/useArgentinaLocations";
import { AuthContext } from "../context/AuthContext";
import { AlertTriangle } from "lucide-react";
import type { CompanyData } from "../api/companyService";
import { useCurrentUser } from "../hooks/useCurrentUser";

// 🔴 AGREGAR prop onBackToDashboard
const CompanyForm: React.FC<{ 
  nextStep: () => void; 
  onBackToDashboard?: () => void;
}> = ({ nextStep, onBackToDashboard }) => {
  const { user, userId, isAuthenticated } = useCurrentUser();
  const {
    submitCompany,
    loading,
    error: serverError,
    existingCompany,
    loadExistingCompany,
  } = useCompanyForm();

  const [validationError, setValidationError] = useState<string | null>(null);
  const auth = useContext(AuthContext);
  
  console.log("=== CompanyForm Debug ===");
  console.log("🔍 User:", user);
  console.log("🔍 User ID:", userId);
  console.log("🔍 Autenticado:", isAuthenticated);
  console.log("========================");

  // Estado local del formulario
  const [formData, setFormData] = useState<CompanyData>({
    name: "",
    legalName: "",
    taxId: "",
    address: "",
    city: "",
    province: "",
    country: "Argentina",
    postalCode: "",
    industry: "",
  });

  // Cargar datos existentes cuando el componente se monta
  useEffect(() => {
    const initializeForm = async () => {
      const company = await loadExistingCompany();
      if (company) {
        setFormData({
          name: company.name || "",
          legalName: company.legalName || "",
          taxId: company.taxId || "",
          address: company.address || "",
          city: company.city || "",
          province: company.province || "",
          country: company.country || "Argentina",
          postalCode: company.postalCode || "",
          industry: company.industry || "",
        });
      }
    };
    initializeForm();
  }, []);

  // Hook de ubicaciones
  const {
    getProvincias,
    getCiudadesByProvincia,
    loading: locationsLoading,
  } = useArgentinaLocations();

  // Manejo de cambios en inputs y selects
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setValidationError(null);
  };

  // Validación de campos requeridos
  const validateForm = () => {
    const requiredFields: (keyof CompanyData)[] = [
      "legalName",
      "taxId",
      "name",
      "province",
      "city",
      "address",
      "postalCode",
      "industry",
    ];

    return requiredFields.every(
      (field) =>
        formData[field] !== undefined &&
        formData[field] !== null &&
        formData[field].toString().trim() !== ""
    );
  };

  // Envío del formulario
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      setValidationError(
        "Por favor completá todos los campos antes de continuar."
      );
      return;
    }

    try {
      await submitCompany(formData);
      nextStep();
    } catch (err) {
      console.error(err);
      setValidationError(
        "Ocurrió un error al enviar los datos. Intentá nuevamente."
      );
    }
  };

  // 🔴 FUNCIÓN PARA MANEJAR EL BOTÓN VOLVER
  const handleBackButton = () => {
    if (onBackToDashboard) {
      onBackToDashboard(); // Volver al dashboard
    }
  };

  const provinciaOptions = getProvincias();
  const ciudadOptions = formData.province
    ? getCiudadesByProvincia(formData.province)
    : [];

  return (
    <FormContainer
      title="Datos de la empresa"
      subtitle="Contanos sobre tu empresa"
      description="Estos datos nos ayudan a verificar su identidad y avanzar con la evaluación del crédito."
      onSubmit={handleSubmit}
    >
      <div className="w-full">
        <FormField
          label="Razón social / Nombre legal"
          name="legalName"
          value={formData.legalName}
          onChange={handleChange}
          placeholder="Ej: Distribuidora El Sol SRL"
        />
        <small className="text-gray-400 text-xs">
          Debe coincidir con el nombre registrado en AFIP.
        </small>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        <div>
          <FormField
            label="CUIT"
            name="taxId"
            value={formData.taxId}
            onChange={handleChange}
            placeholder="30-71234567-2"
          />
          <small className="text-gray-400 text-xs">
            Solo números y guiones, sin espacios.
          </small>
        </div>
        <div>
          <FormField
            label="Nombre comercial"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="El Sol Distribuciones"
          />
          <small className="text-gray-400 text-xs">
            Nombre con el que la empresa se presenta públicamente.
          </small>
        </div>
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
              : "Seleccioná la provincia donde opera la empresa."}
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
            Especificá la ciudad principal de operaciones.
          </small>
        </div>

        <div className="flex gap-3 justify-between items-start">
          <div className="flex-1 min-w-lg">
            <FormField
              label="Dirección comercial/fiscal"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Ej: Av. Colón 1456"
            />
            <small className="text-gray-400 text-xs">
              Dirección oficial de la empresa o sede principal.
            </small>
          </div>
          <div className="w-40">
            <FormField
              label="Código postal"
              name="postalCode"
              value={formData.postalCode}
              onChange={handleChange}
              placeholder="Ej: B1000"
            />
            <small className="text-gray-400 text-xs">
              Código postal correspondiente a la dirección ingresada.
            </small>
          </div>
        </div>
      </div>

      <div className="col-span-2">
        <FormField
          label="Industria / Rubro"
          name="industry"
          value={formData.industry}
          onChange={handleChange}
          placeholder="Ej: Tecnología, Comercio, Construcción..."
        />
        <small className="text-gray-400 text-xs">
          Describí brevemente el sector en el que opera la empresa.
        </small>
      </div>

      {(validationError || serverError) && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
          <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
          <div>
            <p className="text-red-800 font-medium">Oops!</p>
            <p className="text-red-700 text-sm mt-1">
              {validationError || serverError}
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-between mt-4">
        {/* 🔴 ACTUALIZAR EL BOTÓN VOLVER */}
        <button
          type="button"
          onClick={handleBackButton} // 🔴 USAR LA NUEVA FUNCIÓN
          className="bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg py-2 px-4 font-medium transition-colors"
        >
          Volver
        </button>

        <FormButton
          text={loading ? "Enviando..." : "Continuar"}
          disabled={loading}
        />
      </div>
    </FormContainer>
  );
};

export default CompanyForm;