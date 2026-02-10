import React, { ReactNode, ChangeEvent, FormEvent, useState } from "react";
import { CheckCircle, AlertCircle, Upload } from "lucide-react"; 

// Tipos para los props de cada componente
interface FormContainerProps {
  title?: string;
  children: ReactNode;
  description?: string;
  subtitle?: string;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
}

interface FormSelectOption {
  value: string;
  label: string;
}

interface FormSelectProps {
  label: string;
  name: string;
  value: string;
  disabled?: boolean;
  onChange: (e: ChangeEvent<HTMLSelectElement>) => void;
  options: FormSelectOption[];
}

interface FormFileProps {
  label: string;
  name: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  accept?: string;
  required?: boolean;
}

interface FormFileUploadProps {
  title: string;
  subtitle?: string;
  description: string;
  name: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  accept?: string;
  required?: boolean;
  hasError?: boolean;
  currentFile?: string | null; 
   onClear?: () => void;
}

interface FormButtonProps {
  text?: string;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
}

// Contenedor general del formulario
export const FormContainer: React.FC<FormContainerProps> = ({
  title,
  description,
  children,
  subtitle,
  onSubmit,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow p-6 w-full max-w-4xl mx-auto">
      {title && <h2 className="text-xl font-semibold mb-4">{title}</h2>}
      {subtitle && <h3 className="text-m font-semibold mb-4">{subtitle}</h3>}

      {description && (
        <p className="text-gray-500 mb-4 text-sm">{description}</p>
      )}
      <form onSubmit={onSubmit}>{children}</form>
    </div>
  );
};

// Campo de texto
export const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
}) => {
  return (
    <div className="flex flex-col w-full border-gray-300">
      <label htmlFor={name} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />
    </div>
  );
};

// Select
export const FormSelect: React.FC<FormSelectProps> = ({
  label,
  name,
  value,
  onChange,
  disabled,
  options,
}) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      <label htmlFor={name} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      >
        <option value="">Seleccionar...</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

// Campo de archivo básico
export const FormFile: React.FC<FormFileProps> = ({
  label,
  name,
  onChange,
  accept,
  required = true,
}) => {
  return (
    <div className="flex flex-col w-full">
      <label htmlFor={name} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type="file"
        onChange={onChange}
        accept={accept}
        required={required}
        className="border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
      />
    </div>
  );
};

// Componente para subir archivos

export const FormFileUpload: React.FC<FormFileUploadProps> = ({
  title,
  subtitle,
  description,
  name,
  onChange,
  accept = ".pdf,.jpg,.jpeg,.png",
  required = true,
  hasError = false,
  
  currentFile = null
}) => {
  const [fileName, setFileName] = useState<string>(currentFile || "");
  const [fileStatus, setFileStatus] = useState<
    "empty" | "selected" | "uploading"
  >(currentFile ? "selected" : "empty");

  // Sincronizar con currentFile prop
  React.useEffect(() => {
    if (currentFile) {
      setFileName(currentFile);
      setFileStatus("selected");
    } else {
      setFileName("");
      setFileStatus("empty");
    }
  }, [currentFile]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setFileStatus("selected");
    } else {
      setFileName("");
      setFileStatus("empty");
    }
    onChange(e);
  };

  // Estado: Vacío
  const EmptyState = () => (
    <div className="flex items-center gap-2 text-gray-500">
      <div className="w-4 h-4 border-2 border-gray-300 rounded-full"></div>
      <span className="text-sm">Esperando archivo</span>
    </div>
  );

  // Estado: Subiendo
  const UploadingState = () => (
    <div className="flex items-center gap-2 text-blue-600">
      <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <span className="text-sm">Subiendo...</span>
    </div>
  );

  // Estado: Completado
  const CompletedState = () => (
    <div className="flex items-center gap-2 text-green-600">
      <CheckCircle className="w-4 h-4" />
      <span className="text-sm">Archivo seleccionado</span>
    </div>
  );

  // Estado: Error
  const ErrorState = () => (
    <div className="flex items-center gap-2 text-red-600">
      <AlertCircle className="w-4 h-4" />
      <span className="text-sm">Archivo requerido</span>
    </div>
  );

  return (
    <div className={`border-2 rounded-lg p-4 bg-(--color-fondo) transition-colors ${
      hasError 
        ? 'border-red-300 bg-red-50' 
        : fileName
        ? 'border-green-300 bg-green-50'
        : 'border-gray-300 hover:border-gray-400'
    }`}>
      {/* Header con título y subtítulo */}
      <div className="mb-3">
        <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
        {subtitle && <p className="text-xs text-gray-600 mt-1">{subtitle}</p>}
      </div>

      {/* Descripción */}
      <p className="text-xs text-gray-500 mb-4">{description}</p>

      {/* Botón para subir archivo */}
      <div className="flex items-center gap-3">
        <label
          htmlFor={name}
          className="flex items-center gap-2 px-4 py-2 bg-white text-blue-600 text-sm font-medium rounded-lg cursor-pointer hover:bg-blue-50 transition-colors border border-blue-600"
        >
          <Upload className="w-4 h-4" />
          Seleccionar archivo
        </label>

        <input
          id={name}
          name={name}
          type="file"
          onChange={handleFileChange}
          accept={accept}
          required={required}
          className="hidden"
        />

        {/* Nombre del archivo seleccionado */}
        {fileName && (
          <div className="flex-1">
            <span className="text-sm text-gray-700 truncate flex items-center">
              <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
              <span className="truncate">{fileName}</span>
            </span>
          </div>
        )}
      </div>

      {/* Estado del archivo */}
      <div className="mt-3">
        {hasError && <ErrorState />}
        {!hasError && fileStatus === "empty" && <EmptyState />}
        {!hasError && fileStatus === "uploading" && <UploadingState />}
        {!hasError && fileStatus === "selected" && <CompletedState />}
      </div>

      {/* Información de formatos aceptados */}
      <div className="mt-2">
        <p className="text-xs text-gray-400">
          Formatos aceptados: {accept.replace(/\./g, "").replace(/,/g, ", ")}
        </p>
      </div>
    </div>
  );
};

// Botón de formulario
export const FormButton: React.FC<FormButtonProps> = ({
  text = "Guardar",
  type = "submit",
  onClick,
  disabled = false,
}) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`col-span-2 rounded-lg p-2 font-medium transition ${
        disabled
          ? "bg-gray-400 text-white cursor-not-allowed"
          : "bg-blue-600 hover:bg-blue-700 p-2 text-white"
      }`}
    >
      {text}
    </button>
  );
};
