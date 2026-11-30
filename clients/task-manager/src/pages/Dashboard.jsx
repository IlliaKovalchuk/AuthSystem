
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  ListChecks,
  User,
  Mail,
  ShieldCheck,
  LogOut,
  LoaderCircle,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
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

  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [filter, setFilter] = useState('all')
  const [storageError, setStorageError] = useState('')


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

        const storageKey = `task-manager-tasks-${data.sub}`

        try {
          const savedTasks = JSON.parse(
            localStorage.getItem(storageKey) || '[]'
          )

          setTasks(
            Array.isArray(savedTasks) ? savedTasks : []
          )
        } catch {
          setTasks([])
          setStorageError('Не вдалося завантажити збережені завдання')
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


  function saveTasks(updatedTasks) {
    if (!user) return

    setTasks(updatedTasks)

    try {
      localStorage.setItem(
        `task-manager-tasks-${user.sub}`,
        JSON.stringify(updatedTasks)
      )

      setStorageError('')
    } catch {
      setStorageError('Не вдалося зберегти завдання у браузері')
    }
  }


  function addTask(event) {
    event.preventDefault()

    const title = newTask.trim()

    if (!title) return

    const task = {
      id: crypto.randomUUID(),
      title: title,
      completed: false,
      createdAt: new Date().toISOString(),
    }

    saveTasks([task, ...tasks])

    setNewTask('')
  }


  function toggleTask(id) {
    const updatedTasks = tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            completed: !task.completed,
          }
        : task
    )

    saveTasks(updatedTasks)
  }


  function deleteTask(id) {
    const updatedTasks = tasks.filter(
      (task) => task.id !== id
    )

    saveTasks(updatedTasks)
  }


  function handleLogout() {
    logout()

    navigate('/', {
      replace: true,
    })
  }


  const completedCount = tasks.filter(
    (task) => task.completed
  ).length

  const activeCount = tasks.length - completedCount


  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') {
      return !task.completed
    }

    if (filter === 'completed') {
      return task.completed
    }

    return true
  })


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">

        <LoaderCircle
          size={40}
          className="animate-spin text-emerald-600"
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
          className="bg-emerald-600 text-white rounded-lg px-4 py-2"
        >
          Повернутися до входу
        </button>

      </div>
    )
  }


  return (
    <div className="min-h-screen bg-slate-100">

      {/* Header */}

      <header className="bg-emerald-700 text-white">

        <div className="max-w-6xl mx-auto px-6 py-5 flex justify-between items-center">

          <div className="flex items-center gap-3">

            <ListChecks size={32} />

            <span className="text-xl font-bold">
              Task Manager
            </span>

          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 hover:text-emerald-200 cursor-pointer"
          >

            <LogOut size={20} />

            Вийти

          </button>

        </div>

      </header>


      <main className="max-w-6xl mx-auto p-6">

        {/* Greeting */}

        <h1 className="text-3xl font-bold text-slate-900">
          Мої завдання
        </h1>

        <p className="text-slate-500 mt-2 mb-8">
          Вітаємо, {user.name || 'користувачу'}!
          Керуйте своїми щоденними завданнями.
        </p>


        {/* User profile */}

        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center gap-4">

              <div className="bg-emerald-100 p-4 rounded-full">

                <User
                  size={32}
                  className="text-emerald-600"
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

                <p className="text-xs text-slate-400 mt-1">
                  ID користувача: {user.sub}
                </p>

              </div>

            </div>

            <div className="bg-emerald-50 text-emerald-700 rounded-xl px-4 py-3 flex items-center gap-2">

              <ShieldCheck size={24} />

              <div>

                <p className="font-medium text-sm">
                  AuthSystem
                </p>

                <p className="text-xs">
                  OAuth 2.0 + PKCE
                </p>

              </div>

            </div>

          </div>

        </div>


        {/* Statistics */}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

          <div className="bg-white rounded-xl shadow-sm p-5">

            <ClipboardList
              size={28}
              className="text-slate-500 mb-3"
            />

            <p className="text-slate-500 text-sm">
              Усього завдань
            </p>

            <p className="text-3xl font-bold text-slate-900 mt-1">
              {tasks.length}
            </p>

          </div>


          <div className="bg-white rounded-xl shadow-sm p-5">

            <Clock
              size={28}
              className="text-amber-500 mb-3"
            />

            <p className="text-slate-500 text-sm">
              Активні завдання
            </p>

            <p className="text-3xl font-bold text-amber-600 mt-1">
              {activeCount}
            </p>

          </div>


          <div className="bg-white rounded-xl shadow-sm p-5">

            <CheckCircle2
              size={28}
              className="text-emerald-600 mb-3"
            />

            <p className="text-slate-500 text-sm">
              Виконані завдання
            </p>

            <p className="text-3xl font-bold text-emerald-600 mt-1">
              {completedCount}
            </p>

          </div>

        </div>


        {/* Task management */}

        <div className="bg-white rounded-2xl shadow-sm p-6">

          <h2 className="text-xl font-bold mb-5">
            Нове завдання
          </h2>

          <form
            onSubmit={addTask}
            className="flex flex-col sm:flex-row gap-3 mb-6"
          >

            <input
              type="text"
              placeholder="Введіть назву завдання..."
              value={newTask}
              onChange={(event) =>
                setNewTask(event.target.value)
              }
              maxLength={200}
              required
              className="flex-1 min-w-0 border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
            />

            <button
              type="submit"
              disabled={!newTask.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-3 rounded-xl flex justify-center items-center gap-2 font-medium cursor-pointer"
            >

              <Plus size={20} />

              Додати

            </button>

          </form>


          {storageError && (
            <p role="alert" className="text-red-600 mb-4">
              {storageError}
            </p>
          )}


          {/* Filters */}

          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-5 mb-5">

            {[
              { id: 'all', title: 'Усі' },
              { id: 'active', title: 'Активні' },
              { id: 'completed', title: 'Виконані' },
            ].map((item) => (

              <button
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer ${
                  filter === item.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >

                {item.title}

              </button>

            ))}

          </div>


          {/* Task list */}

          {filteredTasks.length === 0 ? (

            <div className="text-center py-12">

              <ListChecks
                size={48}
                className="text-slate-300 mx-auto mb-4"
              />

              <p className="text-slate-500">
                Немає завдань для відображення
              </p>

              <p className="text-sm text-slate-400 mt-2">
                Створіть нове завдання або змініть фільтр.
              </p>

            </div>

          ) : (

            <div className="space-y-3">

              {filteredTasks.map((task) => (

                <div
                  key={task.id}
                  className="flex items-center gap-4 border border-slate-200 rounded-xl p-4 hover:bg-slate-50"
                >

                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    aria-label={`Статус завдання ${task.title}`}
                    className="w-5 h-5 accent-emerald-600 cursor-pointer"
                  />

                  <div className="flex-1 min-w-0">

                    <p
                      className={`font-medium break-words ${
                        task.completed
                          ? 'line-through text-slate-400'
                          : 'text-slate-800'
                      }`}
                    >

                      {task.title}

                    </p>

                    <p className="text-xs text-slate-400 mt-1">

                      {new Date(task.createdAt).toLocaleDateString('uk-UA')}

                    </p>

                  </div>

                  <button
                    onClick={() => deleteTask(task.id)}
                    aria-label="Видалити завдання"
                    title="Видалити завдання"
                    className="text-slate-400 hover:text-red-600 p-2 cursor-pointer"
                  >

                    <Trash2 size={20} />

                  </button>

                </div>

              ))}

            </div>

          )}

        </div>


        <footer className="text-center text-sm text-slate-400 mt-8 pb-4">
          © 2026 Task Manager · Powered by AuthSystem
        </footer>

      </main>

    </div>
  )
}
