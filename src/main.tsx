import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { submitScore } from './lib/firebase'
import { onResult } from './lib/storage'

onResult((r) => {
  submitScore(r.game, r.difficulty, r.value).catch((e) => console.warn('No se pudo enviar al ranking', e))
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
