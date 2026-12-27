import { load, save } from '../../lib/storage'

/** Idioma de la zona infantil. El resto de la app está siempre en castellano. */
export type Lang = 'es' | 'en'

let lang: Lang = load<Lang>('infantil:idioma', 'es') === 'en' ? 'en' : 'es'

export const getLang = (): Lang => lang

export function setLang(value: Lang): void {
  lang = value
  save('infantil:idioma', value)
}
