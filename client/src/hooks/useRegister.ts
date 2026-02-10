import { useState } from 'react'
import { z } from 'zod'
import axiosClient from '../lib/axiosClient'

const passwordRules = /(?=.*[A-Z])(?=.*\d).{8,}/

const registerSchema = z
  .object({
    name: z.string().min(2, { message: 'Nombre muy corto' }),
    email: z.string().email({ message: 'Email inválido' }),
    password: z.string().regex(passwordRules, {
      message: 'La contraseña debe tener mínimo 8 caracteres, 1 mayúscula y 1 número',
    }),
    confirmPassword: z.string(),
    terms: z.boolean().refine(v => v === true, { message: 'Debes aceptar los términos' }),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmPassword'],
  })

export function useRegister() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    terms: false,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const result = registerSchema.safeParse(formData)
    if (!result.success) {
      const zodErrors: Record<string, string> = {}
      result.error.errors.forEach(err => {
        if (err.path[0]) zodErrors[String(err.path[0])] = err.message
      })
      setErrors(zodErrors)
      return
    }

    setErrors({})
    setLoading(true)

    try {
      const parts = formData.name.trim().split(/\s+/)
      const firstName = parts.shift() || ''
      const lastName = parts.join(' ') || ''

      await axiosClient.post('/auth/register', {
        firstName,
        lastName,
        email: formData.email,
        password: formData.password,
      })

      localStorage.setItem('verifyEmail', formData.email)
      localStorage.setItem('isRegistration', 'true')
      window.location.href = `/verify-pin?email=${encodeURIComponent(formData.email)}`
    } catch (err: any) {
      console.error('Register error', err)
      alert(err.response?.data?.message || 'Error al registrarse')
    } finally {
      setLoading(false)
    }
  }

  return { formData, errors, loading, handleChange, handleSubmit }
}
