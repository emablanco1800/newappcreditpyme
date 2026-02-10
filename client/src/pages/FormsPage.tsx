// FormsPage.tsx
import { useState } from "react";
import CompanyForm from "../components/CompanyForm";
import UserForm from "../components/UserForm";
import FormFiles from "../components/FormFiles";
import FormsPanel from "../components/FormsPanel";
import CreditSummary from "../components/CreditSummary";

// 🔴 AGREGAR prop para manejar el volver al dashboard
const FormsPage = ({ onBackToDashboard }: { onBackToDashboard?: () => void }) => {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  // 🔴 FUNCIÓN PARA VOLVER AL DASHBOARD
  const handleBackToDashboard = () => {
    if (onBackToDashboard) {
      onBackToDashboard();
    }
  };

  const steps = ["Empresa", "Representante", "Documentos", "Firma"];

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Barra de progreso modificada - Sin líneas conectoras */}
      <div className="flex justify-between items-center gap-2">
        {steps.map((label, index) => {
          const stepNumber = index + 1;
          const isCompleted = stepNumber < step;
          const isCurrent = stepNumber === step;

          return (
            <div key={label} className="flex-1 flex flex-col items-center">
              {/* Rectángulo con degradado */}
              <div
                className={`
                  w-full h-12 rounded-lg flex items-center justify-center relative mb-2
                  transition-all duration-300
                  ${
                    isCompleted || isCurrent
                      ? "bg-linear-to-r from-blue-600 via-blue-400 to-blue-200 text-white"
                      : "bg-gray-200 text-gray-500"
                  }
                  ${isCurrent ? "ring-2 ring-blue-400 shadow-lg" : ""}
                `}
              >
                {/* Check para pasos completados */}
                {isCompleted && (
                  <div className="absolute left-4">
                    <svg
                      className="w-5 h-5 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                )}

                {/* Punto para paso actual */}
                {isCurrent && !isCompleted && (
                  <div className="absolute left-4 w-3 h-3 bg-white rounded-full"></div>
                )}

                <span
                  className={`text-sm font-medium ${
                    isCompleted || isCurrent ? "text-white" : "text-gray-600"
                  }`}
                >
                  {label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Resumen de la solicitud */}
      <div className="flex justify-center items-center  bg-gray-100 my-6 ">
        <CreditSummary
          initialCreditAmount={25000000}
          initialMonths={30}
          annualRate={75}
        />
      </div>

      {/* Formularios */}
      {step === 1 && (
        <CompanyForm 
          nextStep={nextStep} 
          onBackToDashboard={handleBackToDashboard} // 🔴 PASAR LA PROP
        />
      )}
      {step === 2 && <UserForm nextStep={nextStep} prevStep={prevStep} />}
      {step === 3 && <FormFiles nextStep={nextStep} prevStep={prevStep} />}
      {step === 4 && <FormsPanel prevStep={prevStep} />}
    </div>
  );
};

export default FormsPage;