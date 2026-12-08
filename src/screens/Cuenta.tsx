import { useState, type FormEvent } from 'react'
import { Header } from '../components/ui'
import { Avatar } from '../components/Avatar'
import { login, logout, register, resetPassword, resizePhoto, savePhoto, useProfile, useUser } from '../lib/firebase'

const ERRORS: Record<string, string> = {
  'auth/invalid-email': 'El correo no es válido.',
  'auth/missing-password': 'Escribe una contraseña.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/email-already-in-use': 'Ya hay una cuenta con ese correo. Prueba a entrar.',
  'auth/invalid-credential': 'Correo o contraseña incorrectos.',
  'auth/user-not-found': 'No hay ninguna cuenta con ese correo.',
  'auth/wrong-password': 'Contraseña incorrecta.',
  'auth/too-many-requests': 'Demasiados intentos. Espera un momento.',
  'auth/network-request-failed': 'Sin conexión a internet.',
  'auth/operation-not-allowed': 'Falta activar el acceso con correo en Firebase.',
}

function message(e: unknown): string {
  const code = (e as { code?: string }).code ?? ''
  return ERRORS[code] ?? 'Algo ha fallado. Inténtalo de nuevo.'
}

export function Cuenta({ onBack, onRanking }: { onBack: () => void; onRanking: () => void }) {
  const user = useUser()
  const profile = useProfile(user)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo(null)
    if (mode === 'register' && !name.trim()) {
      setError('Escribe tu nombre: es el que verá la familia en el ranking.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'register') await register(name, email, password)
      else await login(email, password)
    } catch (err) {
      setError(message(err))
    } finally {
      setBusy(false)
    }
  }

  const forgot = async () => {
    setError(null)
    if (!email.trim()) {
      setError('Escribe tu correo y vuelve a pulsar.')
      return
    }
    try {
      await resetPassword(email)
      setInfo('Te hemos enviado un correo para cambiar la contraseña.')
    } catch (err) {
      setError(message(err))
    }
  }

  if (user === undefined) {
    return (
      <div className="screen">
        <Header title="Mi cuenta" onBack={onBack} />
        <p className="center muted">Cargando…</p>
      </div>
    )
  }

  if (user) {
    return (
      <div className="screen">
        <Header title="Mi cuenta" onBack={onBack} />
        <div className="start">
          <label className="photo-picker">
            <Avatar name={user.displayName} photo={profile?.photo} size={96} />
            <span className="photo-edit">📷</span>
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                setPhotoBusy(true)
                setError(null)
                try {
                  await savePhoto(await resizePhoto(file))
                } catch {
                  setError('No se ha podido guardar la foto. Prueba con otra.')
                } finally {
                  setPhotoBusy(false)
                }
              }}
            />
          </label>
          <p className="muted small">{photoBusy ? 'Guardando foto…' : 'Toca la imagen para poner tu foto'}</p>
          {profile?.photo && (
            <button className="link-btn" onClick={() => savePhoto(null)}>
              Quitar foto
            </button>
          )}
          {error && <p className="form-error">{error}</p>}
          <h2>{user.displayName}</h2>
          <p className="muted">{user.email}</p>
          <p className="muted">Tus partidas terminadas se suman al ranking de la familia.</p>
          <button className="primary-btn" onClick={onRanking}>
            🏆 Ver ranking familiar
          </button>
          <button className="secondary-btn" onClick={() => logout()}>
            Cerrar sesión
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen">
      <Header title="Mi cuenta" onBack={onBack} />
      <form className="start form" onSubmit={submit}>
        <div className="segmented">
          <button type="button" className={mode === 'login' ? 'on' : ''} onClick={() => setMode('login')}>
            Entrar
          </button>
          <button
            type="button"
            className={mode === 'register' ? 'on' : ''}
            onClick={() => setMode('register')}
          >
            Crear cuenta
          </button>
        </div>
        {mode === 'register' && (
          <label>
            Tu nombre
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Por ejemplo, Fernando" maxLength={20} />
          </label>
        )}
        <label>
          Correo
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === 'register' ? 'Mínimo 6 caracteres' : ''}
          />
        </label>
        {error && <p className="form-error">{error}</p>}
        {info && <p className="form-info">{info}</p>}
        <button className="primary-btn" type="submit" disabled={busy}>
          {busy ? 'Un momento…' : mode === 'login' ? 'Entrar' : 'Crear cuenta'}
        </button>
        {mode === 'login' && (
          <button type="button" className="link-btn" onClick={forgot}>
            He olvidado la contraseña
          </button>
        )}
        <p className="muted small">
          No hace falta cuenta para jugar. La cuenta sirve para aparecer en el ranking de la familia.
        </p>
      </form>
    </div>
  )
}
