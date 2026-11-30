
import { useEffect, useRef, useState } from 'react'

import {
  useNavigate,
  useLocation,
  Link,
} from 'react-router-dom'

import {
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'

import { handleCallback } from '../services/oauth'


export default function Callback() {
  const navigate = useNavigate()
  const location = useLocation()

  const started = useRef(false)

  const [error, setError] = useState('')


  useEffect(() => {
    if (started.current) {
      return
    }

    started.current = true

    async function authorize() {
      try {
        await handleCallback(location.search)

        navigate('/dashboard', {
          replace: true,
        })

      } catch (err) {
        setError(err.message)

        window.history.replaceState(
          window.history.state,
          '',
          '/callback'
        )
      }
    }

    authorize()

  }, [location.search, navigate])


  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md text-center">

        {error ? (
          <>

            <AlertCircle
              size={48}
              className="text-red-500 mx-auto mb-4"
            />

            <h1 className="text-xl font-bold mb-3">
              Помилка авторизації
            </h1>

            <p className="text-slate-500 mb-6">
              {error}
            </p>

            <Link
              to="/"
              className="text-indigo-600 hover:underline"
            >
              Повернутися до входу
            </Link>

          </>
        ) : (
          <>

            <LoaderCircle
              size={48}
              className="text-indigo-600 animate-spin mx-auto mb-4"
            />

            <h1 className="text-xl font-bold mb-3">
              Виконується авторизація
            </h1>

            <p className="text-slate-500">
              Отримуємо токен доступу від AuthSystem...
            </p>

          </>
        )}

      </div>

    </div>
  )
}
