
const CLIENT_ID = 'student-journal'

const REDIRECT_URI =
  'http://localhost:5173/callback'

const AUTHORIZATION_URL =
  'http://localhost:5175/api/oauth/authorize'

const TOKEN_URL = '/api/oauth/token'

const USERINFO_URL = '/api/oauth/userinfo'

const SCOPE = 'profile email'


function base64UrlEncode(bytes) {
  return btoa(
    String.fromCharCode(...bytes)
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}


function generateRandomString() {
  const bytes = new Uint8Array(32)

  crypto.getRandomValues(bytes)

  return base64UrlEncode(bytes)
}


async function generateCodeChallenge(verifier) {
  const encoder = new TextEncoder()

  const data = encoder.encode(verifier)

  const digest = await crypto.subtle.digest(
    'SHA-256',
    data
  )

  return base64UrlEncode(
    new Uint8Array(digest)
  )
}


export async function startAuthorization() {
  const codeVerifier = generateRandomString()

  const codeChallenge =
    await generateCodeChallenge(codeVerifier)

  const state = generateRandomString()

  sessionStorage.setItem(
    'oauth_code_verifier',
    codeVerifier
  )

  sessionStorage.setItem(
    'oauth_state',
    state
  )

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state: state,
    scope: SCOPE,
  })

  window.location.assign(
    `${AUTHORIZATION_URL}?${params.toString()}`
  )
}


export async function handleCallback(search) {
  const params = new URLSearchParams(search)

  const code = params.get('code')
  const state = params.get('state')
  const error = params.get('error')

  const savedState =
    sessionStorage.getItem('oauth_state')

  const codeVerifier =
    sessionStorage.getItem('oauth_code_verifier')

  sessionStorage.removeItem('oauth_state')
  sessionStorage.removeItem('oauth_code_verifier')

  if (!state || !savedState || state !== savedState) {
    throw new Error('Помилка перевірки OAuth state')
  }

  if (error) {
    if (error === 'access_denied') {
      throw new Error(
        'Ви відхилили надання доступу'
      )
    }

    throw new Error(error)
  }

  if (!code || !codeVerifier) {
    throw new Error(
      'Відсутній код авторизації або PKCE verifier'
    )
  }

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code: code,
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    code_verifier: codeVerifier,
  })

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    credentials: 'omit',

    headers: {
      'Content-Type':
        'application/x-www-form-urlencoded',
    },

    body: body.toString(),
  })

  const data = await response.json()

  if (!response.ok || !data.access_token) {
    throw new Error(
      data.error || 'Не вдалося отримати Access Token'
    )
  }

  sessionStorage.setItem(
    'access_token',
    data.access_token
  )

  return data
}


export async function getUserInfo() {
  const token =
    sessionStorage.getItem('access_token')

  if (!token) {
    return null
  }

  const response = await fetch(USERINFO_URL, {
    credentials: 'omit',

    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  if (response.status === 401) {
    sessionStorage.removeItem('access_token')

    return null
  }

  if (!response.ok) {
    throw new Error(
      'Не вдалося отримати інформацію користувача'
    )
  }

  return await response.json()
}


export function logout() {
  sessionStorage.removeItem('access_token')
}
