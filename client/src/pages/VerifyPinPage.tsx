/**
 * VerifyPinPage Component
 * 
 * This component handles the PIN verification process for both login and registration flows.
 * It includes PIN input, verification, expiration timer, and success screens.
 */
import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'


export default function VerifyPinPage() {
  // State for the 6-digit PIN input
  const [pin, setPin] = useState(['', '', '', '', '', ''])
  // Timer for PIN expiration (10 minutes in seconds)
  const [timeLeft, setTimeLeft] = useState(600)
  // User email for verification
  const [email, setEmail] = useState('')
  // Loading state for API calls
  const [isLoading, setIsLoading] = useState(false)
  // Error message state
  const [error, setError] = useState('')
  // Success state after verification
  const [loginSuccess, setLoginSuccess] = useState(false)
  // Flag to differentiate between registration and login verification
  const [isRegistration, setIsRegistration] = useState(false)
  
  // React Router hooks
  const location = useLocation()
  const navigate = useNavigate()

  /**
   * Get email from URL parameters or localStorage
   * If no email is found, redirect to login page
   * Also check if this is a registration or login verification
   */
/**
 * Get email from URL parameters or localStorage
 * If no email is found, redirect to login page
 * Also check if this is a registration or login verification
 */
useEffect(() => {
  // 🔴 PROBLEMA: Buscas 'verifyEmail' pero AuthContext guarda 'pendingVerification'
  // ✅ SOLUCIÓN: Buscar en el lugar correcto
  const pendingEmail = localStorage.getItem('pendingVerification');
  
  if (pendingEmail) {
    setEmail(pendingEmail);
    // Opcional: también guardar como verifyEmail para compatibilidad
    localStorage.setItem('verifyEmail', pendingEmail);
  } else {
    // Fallback: buscar el email antiguo por si acaso
    const storedEmail = localStorage.getItem('verifyEmail');
    if (storedEmail) {
      setEmail(storedEmail);
    } else {
      // If no email is found, redirect to login
      navigate('/login');
    }
  }
  
  // Check if this is a registration or login verification
  const isReg = localStorage.getItem('isRegistration') === 'true';
  setIsRegistration(isReg);
}, [location, navigate]);

  /**
   * Timer for PIN expiration countdown
   * Updates every second until it reaches zero
   */
  useEffect(() => {
    if (timeLeft <= 0) return
    
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1)
    }, 1000)
    
    return () => clearInterval(timer)
  }, [timeLeft])

  /**
   * Format remaining time as mm:ss
   * @returns {string} Formatted time string
   */
  const formatTimeLeft = () => {
    const minutes = Math.floor(timeLeft / 60)
    const seconds = timeLeft % 60
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`
  }

  /**
   * Handle changes in PIN input fields
   * Allows only one digit per input and auto-focuses next field
   * @param {number} index - Index of the current input field
   * @param {string} value - Input value
   */
  const handlePinChange = (index: number, value: string) => {
    if (value.length > 1) return // Allow only one digit per input
    
    const newPin = [...pin]
    newPin[index] = value
    setPin(newPin)
    
    // Move to next input if a digit was entered
    if (value && index < 5) {
      const nextInput = document.getElementById(`pin-${index + 1}`)
      if (nextInput) nextInput.focus()
    }
  }

  /**
   * Handle backspace key to move to previous input field
   * @param {number} index - Index of the current input field
   * @param {React.KeyboardEvent} e - Keyboard event
   */
  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      const prevInput = document.getElementById(`pin-${index - 1}`)
      if (prevInput) prevInput.focus()
    }
  }

  /**
   * Verify the entered PIN
   * Handles both test users and API verification
   */
/**
 * Verify the entered PIN
 * Handles both test users and API verification
 */
const handleVerify = async () => {
  const pinValue = pin.join('')
  if (pinValue.length !== 6) {
    setError('Por favor ingresa el código completo de 6 dígitos')
    return
  }

  setIsLoading(true)
  setError('')

  // Test users for development/testing
  if ((email === 'test@example.com' && pinValue === '123456') || 
      (email === 'registro@example.com' && pinValue === '123456')) {
    // Simulate loading delay
    setTimeout(() => {
      // Show success screen
      setLoginSuccess(true)
      
      // Clean up localStorage
      localStorage.removeItem('verifyEmail')
      localStorage.removeItem('isRegistration')
      
      // Redirect to home page after delay
      setTimeout(() => {
        navigate('/home')
      }, 3000)
    }, 1000)
    return
  }

  try {
    const apiBase = import.meta.env.VITE_API_URL || '/api'
    const response = await fetch(`${apiBase}/auth/verify-pin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, pin: pinValue }),
      credentials: 'include',
    })

    const data = await response.json()

    if (!response.ok) {
      // 🔴 MOSTRAR ERROR ESPECÍFICO DEL BACKEND
      const errorMessage = data.message || 'Error al verificar el PIN'
      throw new Error(errorMessage)
    }

    // Show success screen and clean up
    setLoginSuccess(true)
    localStorage.removeItem('verifyEmail')
    localStorage.removeItem('isRegistration')
    
    // Redirect to home page after delay
    setTimeout(() => {
      navigate('/home')
    }, 3000)
  } catch (err: any) {
    // 🔴 MEJOR MANEJO DE ERRORES
    console.error('Error verifying PIN:', err)
    
    // Mensajes de error más específicos
    if (err.message.includes('PIN') || err.message.includes('pin') || err.message.includes('código')) {
      setError(err.message)
    } else if (err.message.includes('expir') || err.message.includes('expired')) {
      setError('El código ha expirado. Por favor solicita uno nuevo.')
    } else if (err.message.includes('invalid') || err.message.includes('inválido')) {
      setError('Código PIN inválido. Por favor verifica e intenta nuevamente.')
    } else {
      setError('Error al verificar el PIN. Por favor intenta nuevamente.')
    }
    
    // 🔴 LIMPIAR EL PIN Y ENFOCAR PRIMER INPUT
    setPin(['', '', '', '', '', ''])
    const firstInput = document.getElementById('pin-0')
    if (firstInput) firstInput.focus()
    
  } finally {
    setIsLoading(false)
  }
}
  /**
   * Resend verification code
   * Handles both test users and API resend
   */
/**
 * Resend verification code
 * Handles both test users and API resend
 */
const handleResendCode = async () => {
  if (!email) {
    setError('No se encontró el email para reenviar el código');
    return;
  }

  setIsLoading(true);
  setError('');

  // For test users, just reset the timer
  if (email === 'test@example.com' || email === 'registro@example.com') {
    setTimeout(() => {
      setTimeLeft(600);
      setPin(['', '', '', '', '', '']);
      setError(''); // Limpiar errores anteriores
      alert('Se ha enviado un nuevo código a tu correo');
      setIsLoading(false);
      
      // Enfocar primer input
      const firstInput = document.getElementById('pin-0');
      if (firstInput) firstInput.focus();
    }, 1000);
    return;
  }

  try {
    const apiBase = import.meta.env.VITE_API_URL || '/api';
    
    // 🔴 MEJORA: Usar el endpoint correcto según si es registro o login
    const endpoint = isRegistration ? '/auth/register' : '/auth/login';
    
    const response = await fetch(`${apiBase}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email, 
        ...(isRegistration && { 
          // Si es registro, necesitas reenviar los datos básicos
          name: localStorage.getItem('pendingName') || 'Usuario',
          password: 'temporary' // O el password temporal que usaste
        })
      }),
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Error al reenviar el código');
    }

    // Reset timer, PIN inputs y limpiar errores
    setTimeLeft(600);
    setPin(['', '', '', '', '', '']);
    setError('');
    alert('Se ha enviado un nuevo código a tu correo');
    
    // Enfocar primer input después de reenviar
    const firstInput = document.getElementById('pin-0');
    if (firstInput) firstInput.focus();
    
  } catch (err: any) {
    console.error('Error resending code:', err);
    setError(err.message || 'Error al reenviar el código');
  } finally {
    setIsLoading(false);
  }
};

  return (
    <div className="register-modal-wrapper" style={{paddingTop:32, paddingBottom:32}}>
      <div className="register-card" style={{padding: '20px'}}>
        {loginSuccess ? (
          // Success screen (login or registration)
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-between w-full mb-4" style={{margin: '20px'}}>
              <div></div> {/* Empty div to maintain close button alignment */}
              <button 
                type="button" 
                onClick={() => (window.location.href = '/')} 
                className="text-[#9EA5AE] text-3xl font-medium hover:opacity-70 transition-opacity bg-transparent border-none p-0 outline-none"
              >
                ✕
              </button>
            </div>
            
            {/* Dynamic title based on registration/login mode */}
            <div className="text-center mb-6" style={{marginTop: '80px'}}>
              <h1 className="text-xl font-extrabold leading-tight">
                {isRegistration ? '¡Tu cuenta está verificada!' : '¡Inicio de sesión exitoso!'}
              </h1>
            </div>
            
            {/* Success checkmark icon */}
            <div className="mx-auto mb-6" style={{marginTop: '80px'}}>
              <div className="w-16 h-16 rounded-full bg-[#4CD964] flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 6L9 17L4 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            
            {/* Dynamic description text based on registration/login mode */}
            <div className="text-center" style={{marginTop: '80px', marginBottom: '80px'}}>
              <p className="text-sm text-(--color-gris-medio)">
                {isRegistration ? (
                  <>
                    Ahora puedes acceder a tu panel para iniciar tu<br />
                    solicitud de crédito y gestionar tu empresa.
                  </>
                ) : (
                  <>
                    Has accedido correctamente a tu cuenta.<br />
                    Ahora puedes gestionar tu panel y revisar tus<br />
                    solicitudes de crédito para tu empresa.
                  </>
                )}
              </p>
            </div>
            
            {/* Action button with dynamic text */}
            <button
              type="button"
              onClick={() => window.location.href = '/'}
              className="w-full h-12 py-3 bg-[#2462FF] text-white rounded-[10px] font-medium hover:bg-opacity-90 transition-colors"
              style={{marginTop: '80px'}}
            >
              {isRegistration ? 'Ir al panel' : 'Acceder'}
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4" style={{margin: '20px'}}>
              <button 
                type="button" 
                onClick={() => window.history.back()} 
                className="text-[#2462FF] text-3xl font-medium hover:opacity-70 transition-opacity bg-transparent border-none p-0 outline-none"
              >
                ←
              </button>
              <button 
                type="button" 
                onClick={() => (window.location.href = '/')} 
                className="text-[#9EA5AE] text-3xl font-medium hover:opacity-70 transition-opacity bg-transparent border-none p-0 outline-none"
              >
                ✕
              </button>
            </div>

            <div className="text-center mb-6">
          <div className="mx-auto mb-3 w-12 h-12 flex items-center justify-center">
            {/* ✅ SVG sin errores de sintaxis JSX */}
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
        </div>

            <div className="text-center" style={{margin: '50px'}}>
              <h2 className="text-2xl font-extrabold">¡Ya casi estás dentro!</h2>
              <p className="text-sm text-(--color-gris-medio) mt-2">
                Ingresá el código de 6 dígitos que enviamos a tu correo.
              </p>
            </div>

            <div className="flex justify-center gap-[10px] my-8 mx-auto" style={{marginLeft: '40px', marginRight: '40px'}}>
              {pin.map((digit, index) => (
                <input
                  key={index}
                  id={`pin-${index}`}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  className="w-[48px] h-[48px] text-center border border-[#e6e9ee] rounded-[10px] text-lg font-medium focus:border-[#2462FF] focus:outline-none"
                />
              ))}
            </div>

            {error && (
              <div className="text-center text-(--color-error) text-sm mb-4">
                {error}
              </div>
            )}

            <div className="text-center text-sm text-[#F5A623] mb-20 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2">
                <path d="M12 2v10l4.24 4.24"></path>
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
              El código expira en {formatTimeLeft()}
            </div>

          

<div className='flex flex-col gap-5'>
  <button
              type="button"
              onClick={handleVerify}
              disabled={isLoading || pin.some(digit => !digit)}
              className="w-full h-12 py-3 bg-[#2462FF] text-white rounded-[10px] font-medium hover:bg-opacity-90 transition-colors disabled:bg-opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Verificando...' : 'Verificar cuenta'}
            </button>

           

            <button
              type="button"
              onClick={handleResendCode}
              disabled={isLoading || timeLeft > 540} // Deshabilitar por 1 minuto después de enviar
              className="w-full py-3 border border-[#e6e9ee] rounded-[10px] text-(--color-texto) font-medium hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reenviar código
            </button>
</div>
            
          </>
        )}
      </div>
    </div>
  )
}