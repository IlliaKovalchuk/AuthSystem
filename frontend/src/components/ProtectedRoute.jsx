
import {
  Navigate,
  useLocation,
} from 'react-router-dom'

import { LoaderCircle } from 'lucide-react'

import { useAuth } from '../context/AuthContext'


export default function ProtectedRoute({ children }) {
  const { user, loading, error } = useAuth()

  const location = useLocation()


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">

        <LoaderCircle
          size={40}
          className="animate-spin text-blue-600"
        />

      </div>
    )
  }


  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 gap-4">

        <p className="text-red-600">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Повторити
        </button>

      </div>
    )
  }


  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location.pathname + location.search,
        }}
        replace
      />
    )
  }


  return children
}
