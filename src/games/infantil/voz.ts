import { load, save } from '../../lib/storage'
import { getLang, type Lang } from './idioma'

// Voz y sonidos de la zona infantil: todo se explica en voz alta para no tener que leer.

let muted = load('infantil:silencio', false)
let audio: AudioContext | null = null
let unlocked = false

export const isMuted = () => muted

export function setMuted(value: boolean): void {
  muted = value
  save('infantil:silencio', value)
  if (value) stopSpeaking()
}

const synth = (): SpeechSynthesis | null => ('speechSynthesis' in window ? window.speechSynthesis : null)

const ACCENTS: Record<Lang, string> = { es: 'es-ES', en: 'en-GB' }

function pickVoice(wanted: Lang): SpeechSynthesisVoice | undefined {
  const voices = synth()?.getVoices() ?? []
  const lang = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()
  return voices.find((v) => lang(v) === ACCENTS[wanted].toLowerCase()) ?? voices.find((v) => lang(v).startsWith(wanted))
}

/** iPhone solo permite voz y sonido si empiezan durante un toque: se llama en cada toque. */
export function unlockSound(): void {
  if (!audio && 'AudioContext' in window) audio = new AudioContext()
  if (audio?.state !== 'running') audio?.resume().catch(() => {})
  if (unlocked) return
  unlocked = true
  const u = new SpeechSynthesisUtterance(' ')
  u.volume = 0
  synth()?.speak(u)
}

export function stopSpeaking(): void {
  synth()?.cancel()
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/** Dice una frase de la zona infantil: en su idioma y solo si no está en silencio. */
export function speak(text: string): Promise<void> {
  if (muted) return silence(text)
  return say(text, getLang())
}

const silence = (text: string) => wait(Math.min(1500, 400 + text.length * 20))

/** Dice una frase y termina cuando acaba de hablar (o tras un rato si no hay voz). */
export function say(text: string, lang: Lang = 'es'): Promise<void> {
  const s = synth()
  if (!s) return silence(text)
  s.cancel()
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = ACCENTS[lang]
    const voice = pickVoice(lang)
    if (voice) u.voice = voice
    u.rate = 0.9
    u.pitch = 1.1
    // Algunos móviles no avisan del final: nunca se espera indefinidamente.
    const timer = setTimeout(resolve, 1200 + text.length * 100)
    const done = () => {
      clearTimeout(timer)
      resolve()
    }
    u.onend = done
    u.onerror = done
    s.speak(u)
  })
}

function tones(freqs: number[], step: number, volume: number): void {
  if (muted || audio?.state !== 'running') return
  const ctx = audio
  freqs.forEach((f, i) => {
    const t = ctx.currentTime + i * step
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = f
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.32)
  })
}

export const sound = {
  tap: () => tones([520], 0, 0.08),
  good: () => tones([523, 659, 784], 0.09, 0.15),
  soft: () => tones([330, 294], 0.12, 0.08),
  party: () => tones([523, 659, 784, 1047, 784, 1047], 0.12, 0.15),
}
