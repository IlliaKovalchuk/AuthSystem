
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react'

import {
  login as apiLogin,
  logout as apiLogout,
  getCurrentUser,
} from '../services/api'


const AuthContext = createContext(null)


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function checkSession() {
      try {
        const currentUser = await getCurrentUser()

        setUser(currentUser)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    checkSession()
  }, [])


  async function login(email, password) {
    const currentUser = await apiLogin(email, password)

    setUser(currentUser)

    return currentUser
  }


  async function logout() {
    await apiLogout()

    setUser(null)
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}


export function useAuth() {
  return useContext(AuthContext)
}
