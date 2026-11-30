
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShieldCheck, LoaderCircle } from 'lucide-react'
import { register } from '../services/api'

export default function Register() {
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const inputClass =
    'w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Паролі не збігаються')
      return
    }

    if (password.length < 8) {
      setError('Пароль повинен містити щонайменше 8 символів')
      return
    }

    setLoading(true)

    try {
      await register(fullName, email, password)
      navigate('/login', {
        state: { registered: true },
        replace: true,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

      <div className="w-full max-w-md">

        <div className="bg-white rounded-2xl shadow-lg p-8">

          <div className="text-center mb-8">

            <div className="bg-blue-50 w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4">
              <ShieldCheck size={36} className="text-blue-600" />
            </div>

            <h1 className="text-2xl font-bold text-slate-900">
              Створення акаунта
            </h1>

            <p className="text-slate-500 mt-2">
              Зареєструйтеся в AuthSystem
            </p>

          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label htmlFor="fullName" className="block text-sm font-medium mb-2">
                Ім'я та прізвище
              </label>

              <input
                id="fullName"
                type="text"
                placeholder="Ваше ім'я"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                minLength={2}
                maxLength={100}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Електронна пошта
              </label>

              <input
                id="email"
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-2">
                Пароль
              </label>

              <input
                id="password"
                type="password"
                placeholder="Мінімум 8 символів"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                maxLength={128}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
                Підтвердження пароля
              </label>

              <input
                id="confirmPassword"
                type="password"
                placeholder="Повторіть пароль"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className={inputClass}
              />
            </div>

            {error && (
              <div role="alert" className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-lg font-medium flex justify-center items-center gap-2"
            >
              {loading && (
                <LoaderCircle size={20} className="animate-spin" />
              )}

              {loading ? 'Реєстрація...' : 'Зареєструватися'}
            </button>

          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Вже маєте акаунт?{' '}
            <Link
              to="/login"
              className="text-blue-600 hover:underline font-medium"
            >
              Увійти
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
