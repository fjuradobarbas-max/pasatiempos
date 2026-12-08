import { initializeApp } from 'firebase/app'
import {
  createUserWithEmailAndPassword,
  getAuth,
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
export const auth = getAuth(app)
// Caché local: las puntuaciones conseguidas sin conexión se envían al volver la red.
const db = initializeFirestore(app, { localCache: persistentLocalCache() })

export function useUser(): User | null | undefined {
  const [user, setUser] = useState<User | null | undefined>(auth.currentUser ?? undefined)
  useEffect(() => onAuthStateChanged(auth, setUser), [])
  return user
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
    best: prev ? (HIGHER_IS_BETTER.has(game) ? Math.max(prev.best, value) : Math.min(prev.best, value)) : value,
    played: (prev?.played ?? 0) + 1,
    updated: serverTimestamp(),
  }
  await setDoc(ref, data)
}

export async function fetchRanking(game: string, difficulty: string): Promise<BestScore[]> {
  const q = query(collection(db, 'best'), where('game', '==', game), where('difficulty', '==', difficulty))
  const snap = await getDocs(q)
  const sign = HIGHER_IS_BETTER.has(game) ? -1 : 1
  return snap.docs.map((d) => d.data() as BestScore).sort((a, b) => sign * (a.best - b.best) || b.played - a.played)
}
