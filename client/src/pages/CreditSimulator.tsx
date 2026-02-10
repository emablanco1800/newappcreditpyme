import { useState, useEffect } from "react";
import { Info } from "lucide-react";
import "../index.css";
import { Link, useNavigate } from "react-router-dom";
import {
  formatCurrency,
  formatNumber,
  getPercentage,
} from "../utils/formatters";
import {
  CheckCircle,
  Building2,
  ClipboardList,
  Users,
  ChartNoAxesColumn,
  Star,
  ArrowUp,
  User,
  Headset,
  EyeOff,
  CalendarDays,
  MessageSquareX,
  HandCoins,
  Zap,
  SendHorizontal,
  Landmark,
  Gauge,
} from "lucide-react";

const CreditSimulator = () => {
  const [amount, setAmount] = useState(25000000);
  const [months, setMonths] = useState(30);
  const [showDetails, setShowDetails] = useState(false);
  const navigate = useNavigate();

  const ANNUAL_RATE = 75.0;
  const MIN_AMOUNT = 1000000;
  const MAX_AMOUNT = 50000000;
  const MIN_MONTHS = 6;
  const MAX_MONTHS = 48;

  // Cargar datos guardados al inicializar
  useEffect(() => {
    const savedData = localStorage.getItem("creditSimulation");
    if (savedData) {
      const { amount: savedAmount, months: savedMonths } =
        JSON.parse(savedData);
      setAmount(savedAmount || 25000000);
      setMonths(savedMonths || 30);
    }
  }, []);

  const calculateMonthlyPayment = () => {
    const monthlyRate = ANNUAL_RATE / 100 / 12;
    const payment =
      (amount * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
      (Math.pow(1 + monthlyRate, months) - 1);
    return payment;
  };

  const monthlyPayment = calculateMonthlyPayment();
  const totalCost = monthlyPayment * months;

  // Guardar en localStorage cuando cambien los valores
  // Cargar datos guardados al inicializar
  useEffect(() => {
    try {
      const savedData = localStorage.getItem("creditSimulation");
      console.log("📥 Datos cargados de localStorage:", savedData);

      if (savedData) {
        const parsedData = JSON.parse(savedData);
        console.log("✅ Datos parseados:", parsedData);

        setAmount(parsedData.creditAmount || 25000000);
        setMonths(parsedData.months || 30);
      }
    } catch (error) {
      console.error("❌ Error cargando datos:", error);
      // Valores por defecto en caso de error
      setAmount(25000000);
      setMonths(30);
    }
  }, []);

  const getCreditPercentage = () =>
    getPercentage(amount, MIN_AMOUNT, MAX_AMOUNT);
  const getMonthsPercentage = () =>
    getPercentage(months, MIN_MONTHS, MAX_MONTHS);

  // Guardar en localStorage cuando cambien los valores
  useEffect(() => {
    try {
      const simulationData = {
        amount,
        months,
        monthlyPayment,
        totalCost,
        annualRate: ANNUAL_RATE,
      };

      console.log("💾 Guardando datos:", simulationData);
      localStorage.setItem("creditSimulation", JSON.stringify(simulationData));
      console.log("✅ Datos guardados exitosamente");
      // Debug: ver todas las cookies
      console.log("🍪 Todas las cookies:", document.cookie);
    } catch (error) {
      console.error("❌ Error guardando datos:", error);
    }
  }, [amount, months, monthlyPayment, totalCost]);

  // Función para verificar cookies
  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(";").shift();
    return null;
  };

  const handleSolicitarCredito = () => {
    // Verificar cookies de autenticación
    const authToken =
      getCookie("authToken") || getCookie("token") || getCookie("session");
    const isLoggedIn = authToken !== null;

    console.log("🔐 Verificando autenticación:", { authToken, isLoggedIn });

    if (isLoggedIn) {
      navigate("/solicitude");
    } else {
      // Guardar la URL de destino para después del login
      localStorage.setItem("redirectAfterLogin", "/solicitude");
      navigate("/login");
    }
  };

  return (
    <div className="flex flex-col justify-center min-w-[90%]">
      <section className="min-h-screen min-w-[90%] bg-transparent pt-8 px-4 self-center">
        <div className="max-w-7xl mx-auto">
          {/* Title */}
          <h1 className="text-4xl font-bold text-center mb-8 text-gray-900">
            Simula tu Capital de Crecimiento Hoy
          </h1>

          {/* Main Content */}
          <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Left Card - Define tu Capital */}
            <div className="bg-white rounded-2xl shadow-sm p-8">
              <h2 className="text-xl font-bold mb-8 text-gray-900">
                Define tu Capital
              </h2>

              {/* Credit Amount Slider */}
              <div className="mb-10">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Monto del Crédito
                </label>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-gray-900">
                    {formatCurrency(amount)}
                  </span>
                </div>

                <div className="relative mb-2">
                  <input
                    type="range"
                    min={MIN_AMOUNT}
                    max={MAX_AMOUNT}
                    step={100000}
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                    style={{
                      background: `linear-gradient(to right, #2563eb 0%, #2563eb ${getCreditPercentage()}%, #e5e7eb ${getCreditPercentage()}%, #e5e7eb 100%)`,
                    }}
                  />
                </div>

                <div className="flex justify-between text-xs text-gray-500">
                  <span>${formatNumber(MIN_AMOUNT)}</span>
                  <span>${formatNumber(MAX_AMOUNT)}</span>
                </div>
              </div>

              {/* Repayment Period Slider */}
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Plazo de Devolución
                </label>
                <div className="mb-4">
                  <span className="text-3xl font-bold text-gray-900">
                    {months} meses
                  </span>
                </div>

                <div className="relative mb-2">
                  <input
                    type="range"
                    min={MIN_MONTHS}
                    max={MAX_MONTHS}
                    step={1}
                    value={months}
                    onChange={(e) => setMonths(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                    style={{
                      background: `linear-gradient(to right, #2563eb 0%, #2563eb ${getMonthsPercentage()}%, #e5e7eb ${getMonthsPercentage()}%, #e5e7eb 100%)`,
                    }}
                  />
                </div>

                <div className="flex justify-between text-xs text-gray-500">
                  <span>{MIN_MONTHS} meses</span>
                  <span>{MAX_MONTHS} meses</span>
                </div>
              </div>

              {/* TNA Badge */}
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-4 py-3 mt-6">
                <Info className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-700">
                  Tasa Nominal Anual (TNA): {ANNUAL_RATE}%
                </span>
              </div>
            </div>

            {/* Right Card - Coste del Capital */}
            <div className="bg-white rounded-2xl shadow-sm p-8 relative">
              <h2 className="text-xl font-bold mb-8 text-gray-900">
                Coste del Capital
              </h2>

              {/* Monthly Payment */}
              <div className="mb-6">
                <div className="text-5xl font-bold text-gray-900 mb-2">
                  {formatCurrency(monthlyPayment)}{" "}
                  <span className="text-2xl font-normal text-gray-600">
                    /mes
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Cuota de Capital Estimada
                </p>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Info className="w-3 h-3" />
                  <span>
                    Incluye intereses, gastos, comisiones e impuestos (CFT)
                  </span>
                </div>
              </div>

              {/* Total Cost */}
              <div className="border-t border-gray-200 pt-6 mb-6">
                <p className="text-sm text-gray-600 mb-1">
                  Costo total del crédito
                </p>
                <p className="text-2xl font-bold text-gray-900 mb-4">
                  {formatCurrency(totalCost)}
                </p>

                {showDetails && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Capital solicitado</span>
                      <span className="font-medium text-gray-900">
                        {formatCurrency(amount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Intereses totales</span>
                      <span className="font-medium text-gray-900">
                        {formatCurrency(totalCost - amount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm border-t border-gray-200 pt-2">
                      <span className="text-gray-700 font-medium">
                        Total a pagar
                      </span>
                      <span className="font-bold text-gray-900">
                        {formatCurrency(totalCost)}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  {showDetails ? "Ocultar" : "Ver"} Desglose
                </button>
              </div>

              <div className="w-full flex justify-center">
                {/* CTA Button */}
                <button
                  onClick={handleSolicitarCredito}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium p-4 rounded-xl transition-colors shadow-sm"
                >
                  Solicitar crédito
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="min-h-screen bg-[#f8f9fb] flex flex-col justify-start mb-8">
        <div className="bg-blue-600 text-white text-center py-6 px-4 rounded-t-lg">
          <h2 className="max-w-3xl mx-auto font-semibold leading-snug text-xl">
            Asegurá hasta <span className="font-bold">$50,000,000</span> en
            capital para tu PyME. Con cuotas fijas desde 6 meses, gestión 100%
            online y respuesta inmediata.
          </h2>
        </div>

        <div className="min-h-full pt-20">
          {/* Contenido */}
          <div className="max-w-6xl mx-auto mt-10 grid grid-cols-1 md:grid-cols-2 gap-10 px-6">
            {/* Tu crédito a tu medida */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 ">
              <h3 className="text-gray-900 font-semibold mb-6 text-xl">
                Tu crédito, a tu medida
              </h3>
              <ul className="space-y-2 text-gray-600 text-sm leading-relaxed">
                <li className="flex items-center gap-2">
                  <EyeOff size={16} className="text-blue-600" /> Tasas fijas y
                  transparentes, sin costos ocultos.
                </li>
                <li className="flex items-center gap-2">
                  <CalendarDays size={16} className="text-blue-600" /> Pagá como
                  te convenga, eligiendo plazos.
                </li>
                <li className="flex items-center gap-2">
                  <MessageSquareX size={16} className="text-blue-600" /> Cancelá
                  anticipadamente total o parcialmente sin penalización.
                </li>
                <li className="flex items-center gap-2">
                  <HandCoins size={16} className="text-blue-600" /> No
                  requerimos garantías reales o hipotecas.
                </li>
              </ul>
            </div>

            {/* Premiamos tu compromiso */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-gray-900 font-semibold mb-3 text-xl">
                Premiamos tu compromiso
              </h3>
              <ul className="space-y-2 text-gray-600 text-sm leading-relaxed">
                <li className="flex items-center gap-2">
                  <Star size={16} className="text-blue-600" /> Accedé a mejores
                  tasas si cumplís con tus pagos.
                </li>
                <li className="flex items-center gap-2">
                  <ArrowUp size={16} className="text-blue-600" /> Aumentá tu
                  monto disponible en futuros solicitudes.
                </li>
                <li className="flex items-center gap-2">
                  <User size={16} className="text-blue-600" /> Gestión directa,
                  sin intermediarios.
                </li>
                <li className="flex items-center gap-2">
                  <Headset size={16} className="text-blue-600" /> Servicio de
                  atención prioritaria al cliente.
                </li>
              </ul>
            </div>

            {/* Beneficios para tu PyME */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-gray-900 font-semibold mb-3 text-xl">
                Beneficios para tu PyME
              </h3>
              <ul className="space-y-2 text-gray-600 text-sm leading-relaxed">
                <li className="flex items-center gap-2">
                  <Zap size={16} className="text-green-500" /> Solicitud 100%
                  online en minutos.
                </li>
                <li className="flex items-center gap-2">
                  <SendHorizontal size={16} className="text-green-500" />{" "}
                  Respuesta rápida, sin largas esperas.
                </li>
                <li className="flex items-center gap-2">
                  <Landmark size={16} className="text-green-500" /> Posibilidad
                  de usar tu cuenta bancaria actual.
                </li>
                <li className="flex items-center gap-2">
                  <Gauge size={16} className="text-green-500" /> Desembolso del
                  capital en menos de 48 horas.
                </li>
              </ul>
            </div>

            {/* Requisitos para acceder */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-gray-900 font-semibold mb-3 text-xl">
                Requisitos para acceder
              </h3>
              <ul className="space-y-2 text-gray-600 text-sm leading-relaxed">
                <li className="flex items-center gap-2">
                  <Building2 size={16} className="text-blue-600" /> Estructura
                  legal vigente (S.A., S.R.L., S.A.S., etc.).
                </li>
                <li className="flex items-center gap-2">
                  <ClipboardList size={16} className="text-blue-600" /> Mínimo
                  2/3 años de antigüedad comprobable.
                </li>
                <li className="flex items-center gap-2">
                  <ChartNoAxesColumn size={16} className="text-blue-600" />{" "}
                  Facturación en rango PyME.
                </li>
                <li className="flex items-center gap-2">
                  <Users size={16} className="text-blue-600" /> Al menos 1
                  empleado registrado.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CreditSimulator;
