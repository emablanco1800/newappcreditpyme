import { useState, useEffect } from "react";
import { Pencil } from "lucide-react";
import { formatCurrency, getPercentage } from '../utils/formatters'; 

interface CreditSummaryProps {
  initialCreditAmount?: number;
  initialMonths?: number;
  annualRate?: number;
  // ❌ REMOVER onFinalize - ya no envía datos directamente
}

const CreditSummary: React.FC<CreditSummaryProps> = ({
  initialCreditAmount = 25000000,
  initialMonths = 30,
  annualRate = 75.0,
}) => {
  const [amount, setAmount] = useState(initialCreditAmount);
  const [months, setMonths] = useState(initialMonths);
  const [isEditing, setIsEditing] = useState(false);

  const MIN_AMOUNT = 1000000;
  const MAX_AMOUNT = 50000000;
  const MIN_MONTHS = 6;
  const MAX_MONTHS = 48;


  // --- Calculations ---
  const monthlyRate = annualRate / 100 / 12;
  const monthlyPayment =
    amount *
    ((monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1));
  const totalCost = monthlyPayment * months;

const handleSave = () => {
  // ✅ Asegurar que amount sea un número válido
  if (isNaN(amount) || amount <= 0) {
    alert('El monto del crédito no es válido');
    return;
  }

  const simulationData = {
    amount: Number(amount), // ✅ Convertir explícitamente
    months: Number(months),
    monthlyPayment: Number(monthlyPayment)
  };
  
  console.log('💾 CreditSummary - Guardando datos en localStorage:', simulationData);
  localStorage.setItem('creditSimulation', JSON.stringify(simulationData));
  
  setIsEditing(false);
};

  const handleCancel = () => {
    // Restaurar los valores originales del localStorage
    const savedData = localStorage.getItem('creditSimulation');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        setAmount(parsedData.amount || initialCreditAmount);
        setMonths(parsedData.months || initialMonths);
      } catch (error) {
        console.error('❌ Error restaurando datos:', error);
      }
    }
    setIsEditing(false);
  };

  return (
    <div className="bg-white shadow-md rounded-2xl px-4 py-3 w-full max-w-4xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">
          Resumen de tu solicitud
        </h3>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="text-gray-500 hover:text-blue-600 transition"
        >
          <Pencil size={20} />
        </button>
      </div>

      <div className="flex gap-4">
        {/* Credit amount and repayment term */}
        <div className="flex gap-2 border border-gray-200 p-2 rounded-lg flex-1 text-sm justify-around items-center">
          {/* Credit Amount */}
          <div className="flex-1">
            <div className="flex flex-col justify-between items-center">
              <span className="text-gray-600 mb-2">Monto del crédito</span>
              <span className="font-bold text-blue-600">
                {formatCurrency(amount)} <span className="text-gray-400 text-xs">ARS</span>
              </span>
            </div>

            {isEditing && (
              <>
                <input
                  type="range"
                  min={MIN_AMOUNT}
                  max={MAX_AMOUNT}
                  step={100000}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #2563eb 0%, #2563eb ${getPercentage(
                      amount,
                      MIN_AMOUNT,
                      MAX_AMOUNT
                    )}%, #e5e7eb ${getPercentage(
                      amount,
                      MIN_AMOUNT,
                      MAX_AMOUNT
                    )}%, #e5e7eb 100%)`,
                  }}
                />
                <div className="flex justify-between text-gray-500 text-xs mt-1">
                  <span>{formatCurrency(MIN_AMOUNT)}</span>
                  <span>{formatCurrency(MAX_AMOUNT)}</span>
                </div>
              </>
            )}
          </div>

          {/* Repayment Term */}
          <div className="flex-1">
            <div className="flex flex-col justify-between items-center">
              <span className="text-gray-600 mb-2">Plazo de devolución</span>
              <span className="font-bold text-blue-600">{months} <span className="text-gray-400 text-xs">meses</span> </span>
            </div>

            {isEditing && (
              <>
                <input
                  type="range"
                  min={MIN_MONTHS}
                  max={MAX_MONTHS}
                  step={1}
                  value={months}
                  onChange={(e) => setMonths(Number(e.target.value))}
                  className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #2563eb 0%, #2563eb ${getPercentage(
                      months,
                      MIN_MONTHS,
                      MAX_MONTHS
                    )}%, #e5e7eb ${getPercentage(
                      months,
                      MIN_MONTHS,
                      MAX_MONTHS
                    )}%, #e5e7eb 100%)`,
                  }}
                />
                <div className="flex justify-between text-gray-500 text-xs mt-1">
                  <span>{MIN_MONTHS} meses</span>
                  <span>{MAX_MONTHS} meses</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Monthly payment and total cost */}
        <div className="flex gap-2 border border-gray-200 p-2 rounded-lg flex-1 items-center text-sm justify-around">
          {/* Monthly Payment */}
          <div className="flex flex-col">
            <span className="text-gray-600 mb-2">Cuota capital estimada</span>
            <span className="font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-lg">
              {formatCurrency(monthlyPayment)} <span className="text-gray-400 text-xs">/mes</span>
            </span>
          </div>

          {/* Total Cost */}
          <div className="flex flex-col">
            <span className="text-gray-600 mb-2">Costo total del crédito</span>
            <span className="font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-lg">
              {formatCurrency(totalCost)} <span className="text-gray-400 text-xs">ARS</span>
            </span>
          </div>
        </div>
      </div>

      {/* Solo botones Guardar/Cancelar cuando está editando */}
      {isEditing && (
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={handleCancel}
            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-400 transition"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition"
          >
            Guardar cambios
          </button>
        </div>
      )}
    </div>
  );
};

export default CreditSummary;