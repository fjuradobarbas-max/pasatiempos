import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { submitScore } from './lib/firebase'
import { onResult } from './lib/storage'

onResult((r) => {
  const warn = (e: unknown) => console.warn('No se pudo enviar al ranking', e)
  submitScore(r.game, r.difficulty, r.value).catch(warn)
  // El reto del día tiene su propia clasificación: «juego@fecha».
  if (r.daily) submitScore(`${r.game}@${r.daily}`, r.difficulty, r.value).catch(warn)
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
