
import { useNavigate } from 'react-router-dom'

import {
  ShieldCheck,
  User,
  Mail,
  LogOut,
  Clock,
  KeyRound,
} from 'lucide-react'

import { useAuth } from '../context/AuthContext'


export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()


  async function handleLogout() {
    await logout()

    navigate('/login', {
      replace: true,
    })
  }


  return (
    <div className="min-h-screen bg-slate-100">

      <header className="bg-blue-700 text-white">

        <div className="max-w-6xl mx-auto px-6 py-5 flex justify-between items-center">

          <div className="flex items-center gap-3">

            <ShieldCheck size={32} />

            <span className="text-xl font-bold">
              AuthSystem
            </span>

          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 hover:text-blue-200"
          >
            <LogOut size={20} />
            Вийти
          </button>

        </div>

      </header>


      <main className="max-w-6xl mx-auto p-6">

        <h1 className="text-3xl font-bold text-slate-900">
          Особистий кабінет
        </h1>

        <p className="text-slate-500 mt-2 mb-8">
          Керування обліковим записом AuthSystem
        </p>


        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">

          <div className="flex items-center gap-4">

            <div className="bg-blue-100 p-4 rounded-full">

              <User
                size={36}
                className="text-blue-600"
              />

            </div>

            <div>

              <h2 className="text-xl font-bold">
                {user?.full_name}
              </h2>

              <p className="flex items-center gap-2 text-slate-500 mt-1">

                <Mail size={16} />

                {user?.email}

              </p>

              <p className="text-sm text-slate-400 mt-1">
                ID користувача: {user?.id}
              </p>

            </div>

          </div>

        </div>


        <div className="bg-green-50 text-green-700 rounded-xl p-5 flex items-center gap-3 mb-6">

          <ShieldCheck size={28} />

          <div>

            <p className="font-semibold">
              Ви успішно автентифіковані
            </p>

            <p className="text-sm">
              Центральна сесія AuthSystem активна
            </p>

          </div>

        </div>


        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div className="bg-white rounded-xl shadow-sm p-6">

            <KeyRound
              size={30}
              className="text-blue-600 mb-4"
            />

            <h3 className="font-bold">
              Тип сесії
            </h3>

            <p className="text-slate-500 mt-2">
              HttpOnly Cookie
            </p>

          </div>


          <div className="bg-white rounded-xl shadow-sm p-6">

            <Clock
              size={30}
              className="text-blue-600 mb-4"
            />

            <h3 className="font-bold">
              Тривалість сесії
            </h3>

            <p className="text-slate-500 mt-2">
              24 години з моменту створення
            </p>

          </div>

        </div>

      </main>

    </div>
  )
}
