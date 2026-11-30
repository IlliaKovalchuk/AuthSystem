
import { useState } from 'react'

import {
  Link,
  useLocation,
  useNavigate,
  Navigate,
} from 'react-router-dom'

import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LoaderCircle,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'


export default function Login() {
  const location = useLocation()
  const navigate = useNavigate()

  const {
    login,
    user,
    loading: authLoading,
  } = useAuth()

  const requestedPath = location.state?.from

  const returnPath =
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/consent?')
      ? requestedPath
      : '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [success, setSuccess] = useState(
    location.state?.registered
      ? 'Реєстрація успішна! Тепер ви можете увійти.'
      : ''
  )


  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setSuccess('')
    setLoading(true)

    try {
      await login(email, password)

      navigate(returnPath, { replace: true })

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }


  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">

        <LoaderCircle
          size={40}
          className="animate-spin text-blue-600"
        />

      </div>
    )
  }


  if (user) {
    return <Navigate to={returnPath} replace />
  }


  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

      <div className="w-full max-w-md">

        <div className="bg-white rounded-2xl shadow-lg p-8">

          <div className="text-center mb-8">

            <div className="bg-blue-50 w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4">

              <ShieldCheck
                size={36}
                className="text-blue-600"
              />

            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              AuthSystem
            </h1>

            <p className="text-slate-500 mt-2">
              Увійдіть до свого облікового запису
            </p>

          </div>


          <form onSubmit={handleSubmit} className="space-y-5">

            <div>

              <label
                htmlFor="email"
                className="block text-sm font-medium mb-2"
              >
                Електронна пошта
              </label>

              <div className="relative">

                <Mail
                  size={20}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

            </div>


            <div>

              <label
                htmlFor="password"
                className="block text-sm font-medium mb-2"
              >
                Пароль
              </label>

              <div className="relative">

                <Lock
                  size={20}
                  className="absolute left-3 top-3 text-slate-400"
                />

                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Введіть пароль"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full border border-slate-300 rounded-lg py-3 pl-10 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                  type="button"
                  aria-label={showPassword ? 'Приховати пароль' : 'Показати пароль'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400"
                >

                  {showPassword
                    ? <EyeOff size={20} />
                    : <Eye size={20} />
                  }

                </button>

              </div>

            </div>


            {error && (
              <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}


            {success && (
              <div role="status" className="bg-green-50 text-green-700 p-3 rounded-lg text-sm">
                {success}
              </div>
            )}


            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-lg font-medium flex justify-center items-center gap-2"
            >

              {loading && (
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
              )}

              {loading ? 'Вхід...' : 'Увійти'}

            </button>

          </form>


          <p className="text-center text-sm text-slate-500 mt-6">

            Немає облікового запису?{' '}

            <Link
              to="/register"
              className="text-blue-600 hover:underline font-medium"
            >
              Зареєструватися
            </Link>

          </p>

        </div>


        <p className="text-center text-sm text-slate-400 mt-6">
          © 2026 AuthSystem
        </p>

      </div>

    </div>
  )
}
