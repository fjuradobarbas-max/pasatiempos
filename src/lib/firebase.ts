import { initializeApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  browserLocalPersistence,
  indexedDBLocalPersistence,
  initializeAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'
import {
  collection,
  doc,
  getDoc,
  getDocs,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore'
import { useEffect, useState } from 'react'

// Estos datos identifican el proyecto de Firebase; no son secretos.
// La seguridad la dan las reglas de Firestore (ver firestore.rules).
const firebaseConfig = {
  apiKey: 'AIzaSyBMZwKVk4K3cduiYWwa0qnDI4vDMNnPGyM',
  authDomain: 'pasatiempos-16219.firebaseapp.com',
  projectId: 'pasatiempos-16219',
  storageBucket: 'pasatiempos-16219.firebasestorage.app',
  messagingSenderId: '893125672618',
  appId: '1:893125672618:web:87802d326b400b8f72dad3',
}

const app = initializeApp(firebaseConfig)
// La sesión se guarda en el dispositivo para no tener que volver a entrar.
export const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] })
// Pide al navegador que no borre los datos guardados (partidas y sesión).
navigator.storage?.persist?.().catch(() => {})
// Caché local: las puntuaciones conseguidas sin conexión se envían al volver la red.
const db = initializeFirestore(app, { localCache: persistentLocalCache() })

export function useUser(): User | null | undefined {
  const [user, setUser] = useState<User | null | undefined>(auth.currentUser ?? undefined)
  useEffect(() => onAuthStateChanged(auth, setUser), [])
  return user
}

export interface Profile {
  name: string
  /** Foto pequeña en formato data URL (JPEG). */
  photo?: string
}

/** Perfil del usuario conectado (nombre y foto), actualizado en tiempo real. */
export function useProfile(user: User | null | undefined): Profile | null {
  const [profile, setProfile] = useState<Profile | null>(null)
  useEffect(() => {
    if (!user) {
      setProfile(null)
      return
    }
    return onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => setProfile((snap.data() as Profile) ?? { name: user.displayName ?? '' }),
      () => setProfile({ name: user.displayName ?? '' }),
    )
  }, [user])
  return profile
}

/** Reduce la imagen a un cuadrado de 160 px para guardarla ligera. */
export async function resizePhoto(file: File, size = 160): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size)
  return canvas.toDataURL('image/jpeg', 0.8)
}

export async function savePhoto(photo: string | null) {
  const user = auth.currentUser
  if (!user) return
  await setDoc(
    doc(db, 'users', user.uid),
    { name: user.displayName ?? '', photo: photo ?? '' },
    { merge: true },
  )
}

/** Fotos de todos los jugadores, por uid. */
export async function fetchPhotos(): Promise<Record<string, string>> {
  const snap = await getDocs(collection(db, 'users'))
  const out: Record<string, string> = {}
  snap.forEach((d) => {
    const p = (d.data() as Profile).photo
    if (p) out[d.id] = p
  })
  return out
}

export async function register(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
  await updateProfile(cred.user, { displayName: name.trim() })
  await setDoc(doc(db, 'users', cred.user.uid), { name: name.trim(), createdAt: serverTimestamp() })
  // Fuerza a refrescar el nombre en la interfaz.
  await cred.user.reload()
  return auth.currentUser
}

export function login(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password)
}

export function logout() {
  return signOut(auth)
}

export function resetPassword(email: string) {
  return sendPasswordResetEmail(auth, email.trim())
}

/** Juegos donde gana la puntuación más alta (en el resto, la más baja). */
export const HIGHER_IS_BETTER = new Set(['letras-en-juego'])

export interface BestScore {
  uid: string
  name: string
  game: string
  difficulty: string
  /** Mejor marca (menor es mejor). */
  best: number
  played: number
  updated?: unknown
}

/** Registra una partida terminada: guarda la mejor marca y el número de partidas. */
export async function submitScore(game: string, difficulty: string, value: number) {
  const user = auth.currentUser
  if (!user) return
  const ref = doc(db, 'best', `${game}_${difficulty}_${user.uid}`)
  let prev: BestScore | null = null
  try {
    const snap = await getDoc(ref)
    prev = snap.exists() ? (snap.data() as BestScore) : null
  } catch {
    // Sin conexión y sin caché: se escribe igualmente.
  }
  const data: BestScore = {
    uid: user.uid,
    name: user.displayName ?? 'Sin nombre',
    game,
    difficulty,
    best: prev ? (HIGHER_IS_BETTER.has(game.split('@')[0]) ? Math.max(prev.best, value) : Math.min(prev.best, value)) : value,
    played: (prev?.played ?? 0) + 1,
    updated: serverTimestamp(),
  }
  await setDoc(ref, data)
}

export async function fetchRanking(game: string, difficulty: string): Promise<BestScore[]> {
  const q = query(collection(db, 'best'), where('game', '==', game), where('difficulty', '==', difficulty))
  const snap = await getDocs(q)
  const sign = HIGHER_IS_BETTER.has(game.split('@')[0]) ? -1 : 1
  return snap.docs.map((d) => d.data() as BestScore).sort((a, b) => sign * (a.best - b.best) || b.played - a.played)
}
