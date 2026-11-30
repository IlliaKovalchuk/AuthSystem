
import { useState } from 'react'

import {
  ListChecks,
  ShieldCheck,
  ArrowRight,
  LoaderCircle,
} from 'lucide-react'

import { startAuthorization } from '../services/oauth'


export default function Login() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')


  async function handleLogin() {
    setLoading(true)
    setError('')

    try {
      await startAuthorization()
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }


  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">

        <div className="w-20 h-20 bg-emerald-100 rounded-2xl flex items-center justify-center mx-auto mb-6">

          <ListChecks
            size={40}
            className="text-emerald-600"
          />

        </div>

        <h1 className="text-3xl font-bold text-center text-slate-900">
          Task Manager
        </h1>

        <p className="text-slate-500 text-center mt-3 mb-8">
          Система управління завданнями
        </p>

        {error && (
          <div className="bg-red-50 text-red-600 rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl py-4 px-4 flex items-center justify-center gap-3 font-medium"
        >

          {loading ? (
            <LoaderCircle
              size={22}
              className="animate-spin"
            />
          ) : (
            <ShieldCheck size={22} />
          )}

          Увійти через AuthSystem

          <ArrowRight size={18} />

        </button>

        <div className="border-t border-slate-200 mt-8 pt-6">

          <p className="text-sm text-slate-400 text-center">
            Авторизація за допомогою OAuth 2.0 та PKCE
          </p>

        </div>

      </div>

    </div>
  )
}
