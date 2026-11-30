
import { useEffect, useState } from 'react'
import { useLocation, Link } from 'react-router-dom'

import {
  ShieldCheck,
  AppWindow,
  ArrowLeftRight,
  User,
  CheckCircle,
  LoaderCircle,
  Lock,
  AlertCircle,
} from 'lucide-react'

import {
  getConsent,
  submitConsent,
} from '../services/api'


const scopeDescriptions = {
  profile: {
    title: 'Інформація профілю',
    description: "Ім'я та ідентифікатор користувача",
  },
  email: {
    title: 'Електронна пошта',
    description: 'Адреса вашої електронної пошти',
  },
}


export default function Consent() {
  const location = useLocation()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')


  useEffect(() => {
    let cancelled = false

    async function loadConsent() {
      setLoading(true)
      setError('')
      setData(null)

      try {
        const params = Object.fromEntries(
          new URLSearchParams(location.search)
        )

        const result = await getConsent(params)

        if (!cancelled) {
          setData(result)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadConsent()

    return () => {
      cancelled = true
    }
  }, [location.search])


  async function handleConsent(approved) {
    setSubmitting(true)
    setError('')

    try {
      const params = Object.fromEntries(
        new URLSearchParams(location.search)
      )

      const result = await submitConsent(
        params,
        approved
      )

      window.location.assign(result.redirect_url)

    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }


  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">

        <LoaderCircle
          size={40}
          className="animate-spin text-blue-600"
        />

      </div>
    )
  }


  if (!data) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">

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
            to="/dashboard"
            className="text-blue-600 hover:underline"
          >
            Повернутися до особистого кабінету
          </Link>

        </div>

      </div>
    )
  }


  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

      <div className="w-full max-w-md">

        <div className="bg-white rounded-2xl shadow-lg p-8">

          <div className="flex justify-center items-center gap-5 mb-6">

            <div className="bg-blue-50 p-4 rounded-xl">
              <ShieldCheck
                size={36}
                className="text-blue-600"
              />
            </div>

            <ArrowLeftRight
              size={24}
              className="text-slate-400"
            />

            <div className="bg-blue-50 p-4 rounded-xl">
              <AppWindow
                size={36}
                className="text-blue-600"
              />
            </div>

          </div>


          <h1 className="text-2xl font-bold text-center text-slate-900">
            Надання доступу
          </h1>

          <p className="text-slate-500 text-center mt-3 mb-6">

            <span className="font-semibold text-slate-800">
              {data.client_name}
            </span>

            {' '}запитує доступ до вашого облікового запису AuthSystem.

          </p>


          <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-4 mb-6">

            <div className="bg-blue-100 rounded-full p-3">

              <User
                size={28}
                className="text-blue-600"
              />

            </div>

            <div>

              <p className="font-semibold text-slate-900">
                {data.user.full_name}
              </p>

              <p className="text-sm text-slate-500">
                {data.user.email}
              </p>

            </div>

          </div>


          <h2 className="font-semibold text-slate-900 mb-4">
            Застосунок запитує доступ до:
          </h2>


          <div className="space-y-4 mb-6">

            {data.scopes.map((scope) => (
              <div
                key={scope}
                className="flex items-start gap-3"
              >

                <CheckCircle
                  size={22}
                  className="text-green-600 shrink-0 mt-1"
                />

                <div>

                  <p className="font-medium text-slate-800">
                    {scopeDescriptions[scope]?.title || scope}
                  </p>

                  <p className="text-sm text-slate-500">
                    {scopeDescriptions[scope]?.description}
                  </p>

                </div>

              </div>
            ))}

          </div>


          {error && (
            <div
              role="alert"
              className="bg-red-50 text-red-600 rounded-lg p-3 mb-4 text-sm"
            >
              {error}
            </div>
          )}


          <div className="border-t border-slate-200 pt-6">

            <div className="grid grid-cols-2 gap-3">

              <button
                onClick={() => handleConsent(false)}
                disabled={submitting}
                className="border border-slate-300 hover:bg-slate-50 disabled:opacity-50 rounded-lg py-3 font-medium text-slate-700"
              >
                Відхилити
              </button>

              <button
                onClick={() => handleConsent(true)}
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg py-3 font-medium flex items-center justify-center gap-2"
              >

                {submitting && (
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                )}

                Дозволити

              </button>

            </div>

          </div>


          <div className="flex justify-center items-center gap-2 mt-6 text-slate-400">

            <Lock size={14} />

            <p className="text-xs">
              Ваш пароль не передається застосунку
            </p>

          </div>

        </div>


        <p className="text-center text-sm text-slate-400 mt-6">
          © 2026 AuthSystem
        </p>

      </div>

    </div>
  )
}
