
const API_URL = '/api'


export async function login(email, password) {
  const response = await fetch(`${API_URL}/session/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Неправильна електронна пошта або пароль')
    }

    throw new Error('Помилка входу до системи')
  }

  return await response.json()
}


export async function register(fullName, email, password) {
  const response = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      full_name: fullName,
      email,
      password,
    }),
  })

  if (!response.ok) {
    if (response.status === 409) {
      throw new Error('Користувач із такою поштою вже існує')
    }

    if (response.status === 422) {
      throw new Error('Перевірте правильність введених даних')
    }

    throw new Error('Помилка реєстрації')
  }

  return await response.json()
}


export async function getCurrentUser() {
  const response = await fetch(`${API_URL}/session/me`, {
    method: 'GET',
    credentials: 'include',
  })

  if (response.status === 401) {
    return null
  }

  if (!response.ok) {
    throw new Error('Не вдалося отримати дані користувача')
  }

  return await response.json()
}


export async function logout() {
  const response = await fetch(`${API_URL}/session/logout`, {
    method: 'POST',
    credentials: 'include',
  })

  if (!response.ok) {
    throw new Error('Помилка виходу із системи')
  }

  return await response.json()
}


export async function getConsent(params) {
  const query = new URLSearchParams(params)

  const response = await fetch(
    `${API_URL}/oauth/consent?${query.toString()}`,
    {
      method: 'GET',
      credentials: 'include',
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Не вдалося отримати інформацію про застосунок'
    )
  }

  return data
}


export async function submitConsent(params, approved) {
  const response = await fetch(`${API_URL}/oauth/consent`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...params,
      approved,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : 'Помилка підтвердження доступу'
    )
  }

  return data
}
