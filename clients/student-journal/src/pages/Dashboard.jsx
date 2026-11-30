
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  BookOpen,
  User,
  Mail,
  ShieldCheck,
  LogOut,
  LoaderCircle,
  GraduationCap,
  Users,
  ClipboardList,
} from 'lucide-react'

import {
  getUserInfo,
  logout,
} from '../services/oauth'


export default function Dashboard() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')


  useEffect(() => {
    let cancelled = false

    async function loadUser() {
      try {
        const data = await getUserInfo()

        if (cancelled) return

        if (!data) {
          navigate('/', { replace: true })
          return
        }

        setUser(data)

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

    loadUser()

    return () => {
      cancelled = true
    }

  }, [navigate])


  function handleLogout() {
    logout()

    navigate('/', {
      replace: true,
    })
  }


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">

        <LoaderCircle
          size={40}
          className="animate-spin text-indigo-600"
        />

      </div>
    )
  }


  if (error || !user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-100 gap-4">

        <p className="text-red-600">
          {error || 'Необхідно увійти в систему'}
        </p>

        <button
          onClick={handleLogout}
          className="bg-indigo-600 text-white rounded-lg px-4 py-2"
        >
          Повернутися до входу
        </button>

      </div>
    )
  }


  return (
    <div className="min-h-screen bg-slate-100">

      <header className="bg-indigo-700 text-white">

        <div className="max-w-6xl mx-auto px-6 py-5 flex justify-between items-center">

          <div className="flex items-center gap-3">

            <BookOpen size={30} />

            <span className="text-xl font-bold">
              Student Journal
            </span>

          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 hover:text-indigo-200"
          >
            <LogOut size={20} />
            Вийти
          </button>

        </div>

      </header>


      <main className="max-w-6xl mx-auto p-6">

        <h1 className="text-3xl font-bold text-slate-900">
          Вітаємо, {user.name || 'користувачу'}!
        </h1>

        <p className="text-slate-500 mt-2 mb-8">
          Ви успішно авторизувалися через AuthSystem
        </p>


        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">

          <div className="flex items-center gap-4 mb-6">

            <div className="bg-indigo-100 p-4 rounded-full">

              <User
                size={36}
                className="text-indigo-600"
              />

            </div>

            <div>

              <h2 className="text-xl font-bold">
                {user.name || 'Користувач'}
              </h2>

              {user.email && (
                <p className="flex items-center gap-2 text-slate-500 mt-1">
                  <Mail size={16} />
                  {user.email}
                </p>
              )}

            </div>

          </div>


          <div className="bg-green-50 text-green-700 rounded-xl p-4 flex items-center gap-3">

            <ShieldCheck size={26} />

            <div>

              <p className="font-semibold">
                Авторизація успішна
              </p>

              <p className="text-sm">
                Дані отримано через OAuth UserInfo API
              </p>

            </div>

          </div>

          <p className="text-sm text-slate-500 mt-4">
            Ідентифікатор користувача: {user.sub}
          </p>

        </div>


        <h2 className="text-xl font-bold mb-4">
          Демонстраційні модулі
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

          {[
            {
              title: 'Студенти',
              icon: Users,
            },
            {
              title: 'Оцінки',
              icon: GraduationCap,
            },
            {
              title: 'Відвідуваність',
              icon: ClipboardList,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-xl p-6 shadow-sm"
            >

              <item.icon
                size={32}
                className="text-indigo-600 mb-4"
              />

              <h3 className="font-semibold text-lg">
                {item.title}
              </h3>

              <p className="text-sm text-slate-400 mt-2">
                Демонстраційний модуль
              </p>

            </div>
          ))}

        </div>

      </main>

    </div>
  )
}
