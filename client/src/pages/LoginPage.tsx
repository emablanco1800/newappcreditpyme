import { useState } from "react";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth"; // ✅ usamos el hook, NO el context directo
// ✅ Importamos los iconos de lucide

// ✅ Validación con Zod
const loginSchema = z.object({
  email: z.string().email({ message: "Email inválido" }),
  password: z
    .string()
    .min(6, { message: "La contraseña debe tener al menos 6 caracteres" }),
});

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const navigate = useNavigate();

  const { login, loading } = useAuth(); // ✅ obtenemos login y loading del contexto

  // ✅ Actualiza los datos del formulario
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Maneja el envío del formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar con Zod
    const validation = loginSchema.safeParse(formData);
    if (!validation.success) {
      const formErrors: Record<string, string> = {};
      validation.error.errors.forEach((err) => {
        const field = err.path[0] as string;
        formErrors[field] = err.message;
      });
      setErrors(formErrors);
      return;
    }

    setErrors({});

    try {
      await login(formData.email, formData.password); // ✅ usamos formData
      navigate("/dashboard"); // redirigir al dashboard
    } catch (err) {
      alert("❌ Error al iniciar sesión. Verifica tus credenciales.");
    }
  };

  // ✅ Función para alternar visibilidad de contraseña
  // const togglePasswordVisibility = () => {
  //   setShowPassword(!showPassword);
  // };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-8">
      <div className="register-card" style={{ 
        padding: "40px", 
        maxWidth: "440px", 
        width: "100%",
        margin: "0 auto" 
      }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="text-[#2462FF] text-3xl font-medium hover:opacity-70 transition-opacity bg-transparent border-none p-0 outline-none"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => (window.location.href = "/")}
            className="text-[#9EA5AE] text-3xl font-medium hover:opacity-70 transition-opacity bg-transparent border-none p-0 outline-none"
          >
            ✕
          </button>
        </div>

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-4 w-12 h-12 flex items-center justify-center">
            <svg
              width="45"
              height="22"
              viewBox="0 0 45 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M42.492 0C42.524 0.000356518 42.5558 0.00397991 42.5877 0.00585938C42.6174 0.0076269 42.6471 0.0076649 42.6766 0.0107422C42.7234 0.0155878 42.7697 0.0240844 42.8162 0.0322266C42.8314 0.0349183 42.8469 0.0360211 42.8621 0.0390625C42.9064 0.0478937 42.9502 0.0594373 42.9939 0.0712891C43.0141 0.0767695 43.0346 0.0808124 43.0545 0.0869141C43.3648 0.181474 43.6564 0.353301 43.8992 0.601562C44.1247 0.832143 44.2812 1.1039 44.3728 1.3916C44.3763 1.40239 44.3803 1.41298 44.3836 1.42383C44.3958 1.46448 44.4053 1.50567 44.4148 1.54688C44.4209 1.57287 44.4274 1.59874 44.4324 1.625C44.4392 1.66094 44.4432 1.6972 44.448 1.7334C44.4515 1.75944 44.4563 1.78529 44.4588 1.81152C44.4658 1.88659 44.4699 1.9618 44.4685 2.03711V16.1641C44.4683 17.2684 43.5729 18.1641 42.4685 18.1641C41.3644 18.1637 40.4688 17.2682 40.4685 16.1641V6.75391L25.8807 21.0215C25.0972 21.7876 23.8431 21.7816 23.0682 21.0068L10.992 8.93066L3.41386 16.5098C2.63282 17.2907 1.36674 17.2907 0.585737 16.5098C-0.195264 15.7287 -0.195227 14.4627 0.585737 13.6816L9.5789 4.68848L9.73027 4.55176C10.5158 3.91079 11.6747 3.95631 12.407 4.68848L24.4978 16.7783L37.5643 4H29.3162C28.2119 3.99977 27.3163 3.10434 27.3162 2C27.3162 0.895589 28.2118 0.000236286 29.3162 0H42.492Z"
                fill="url(#paint0_linear_570_1555)"
              />
              <defs>
                <linearGradient
                  id="paint0_linear_570_1555"
                  x1="0.0350382"
                  y1="-5.66556e-07"
                  x2="44.4853"
                  y2="21.239"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#2563EB" />
                  <stop offset="1" stopColor="#06B6D4" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h2 className="text-2xl font-extrabold">
            Accede a tu espacio de gestión
          </h2>
        </div>

        {/* Google login */}
        <button
          type="button"
          onClick={() => (window.location.href = "/api/auth/google")}
          className="w-full border border-[#e6e9ee] rounded-[10px] py-3 flex items-center justify-center text-(--color-texto) font-medium text-[15px] mb-6"
        >
          <span style={{ marginRight: 8 }}>
            <svg style={{ verticalAlign: "middle" }} width="19" height="19">
              <g>
                <path
                  d="M18.51 9.75c0-.7-.07-1.38-.2-2.03H9v3.84h5.35a4.61 4.61 0 01-2 3.02v2.52h3.19c1.88-1.73 2.97-4.28 2.97-7.35z"
                  fill="#4285F4"
                />
                <path
                  d="M9 19c2.43 0 4.48-.81 5.98-2.17l-3.19-2.52c-.88.6-2 .96-3.4.96-2.61 0-4.82-1.76-5.61-4.12H1.45v2.59A9.01 9.01 0 009 19z"
                  fill="#34A853"
                />
                <path
                  d="M3.39 11.15A5.41 5.41 0 012.94 9c0-.74.13-1.46.36-2.15V4.26H1.46A8.97 8.97 0 000 9c0 1.43.34 2.78.94 3.97l2.45-1.82z"
                  fill="#FBBC05"
                />
                <path
                  d="M9 3.58c1.32 0 2.52.45 3.47 1.33l2.61-2.60C13.45.77 11.4 0 9 0A9 9 0 001.45 4.26l2.45 2.59C4.18 5.34 6.39 3.58 9 3.58z"
                  fill="#EA4335"
                />
              </g>
            </svg>
          </span>
          Ingresar con Google
        </button>

        {/* Separador */}
        <div className="flex items-center justify-between text-[#BEC6D5] my-6">
          <hr className="flex-1 border-[#E6E9EE]" />
          <span className="mx-2">ó</span>
          <hr className="flex-1 border-[#E6E9EE]" />
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="form-label">Correo electrónico</label>
            <input
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Escribe tu email"
              className="form-input w-full"
            />
            {errors.email && (
              <p className="text-sm text-(--color-error) mt-1">
                {errors.email}
              </p>
            )}
          </div>

          <div className="mb-6">
            <label className="form-label">Contraseña</label>
            <div className="relative">
              <input
                name="password"
                type="password"
                
                value={formData.password}
                onChange={handleChange}
                placeholder="Escribe tu contraseña"
                className="form-input w-full pr-10" // ✅ Añadimos padding a la derecha para el icono
              />
             
            </div>
            {errors.password && (
              <p className="text-sm text-(--color-error) mt-1">
                {errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="submit-btn w-full mb-6"
            disabled={loading}
          >
            {loading ? "Cargando..." : "Ingresar"}
          </button>
        </form>

        <div className="text-center text-xs text-(--color-gris-medio) mt-4">
          ¿No tienes cuenta?{" "}
          <Link
            to="/register"
            className="text-(--color-primary) font-semibold hover:underline"
          >
            Regístrate aquí
          </Link>
        </div>
      </div>
    </div>
  );
}
