export interface Word {
  emoji: string
  syllables: string[]
  fem: boolean
}

const w = (emoji: string, syllables: string, gender: 'm' | 'f'): Word => ({
  emoji,
  syllables: syllables.split('-'),
  fem: gender === 'f',
})

export const wordText = (x: Word) => x.syllables.join('')

/** Palabras cortas, de una o dos sílabas. */
export const SHORT_WORDS: Word[] = [
  w('🦆', 'pa-to', 'm'),
  w('🐱', 'ga-to', 'm'),
  w('🐮', 'va-ca', 'f'),
  w('🐵', 'mo-no', 'm'),
  w('🐻', 'o-so', 'm'),
  w('🐸', 'ra-na', 'f'),
  w('🐶', 'pe-rro', 'm'),
  w('🦊', 'zo-rro', 'm'),
  w('🐭', 'ra-tón', 'm'),
  w('🦁', 'le-ón', 'm'),
  w('🐯', 'ti-gre', 'm'),
  w('🐠', 'pez', 'm'),
  w('🍐', 'pe-ra', 'f'),
  w('🍍', 'pi-ña', 'f'),
  w('🍞', 'pan', 'm'),
  w('🧀', 'que-so', 'm'),
  w('🥚', 'hue-vo', 'm'),
  w('🍄', 'se-ta', 'f'),
  w('🏠', 'ca-sa', 'f'),
  w('🌙', 'lu-na', 'f'),
  w('☀️', 'sol', 'm'),
  w('☁️', 'nu-be', 'f'),
  w('🌸', 'flor', 'f'),
  w('🌳', 'ár-bol', 'm'),
  w('🔥', 'fue-go', 'm'),
  w('🚗', 'co-che', 'm'),
  w('🏍️', 'mo-to', 'f'),
  w('🚂', 'tren', 'm'),
  w('⛵', 'bar-co', 'm'),
  w('🎲', 'da-do', 'm'),
  w('🎈', 'glo-bo', 'm'),
  w('🔑', 'lla-ve', 'f'),
  w('📖', 'li-bro', 'm'),
  w('☕', 'ta-za', 'f'),
  w('🕯️', 've-la', 'f'),
  w('✋', 'ma-no', 'f'),
  w('👄', 'bo-ca', 'f'),
]

/** De tres o cuatro sílabas. */
export const LONG_WORDS: Word[] = [
  w('🍅', 'to-ma-te', 'm'),
  w('👞', 'za-pa-to', 'm'),
  w('🐰', 'co-ne-jo', 'm'),
  w('⚽', 'pe-lo-ta', 'f'),
  w('🍦', 'he-la-do', 'm'),
  w('🐢', 'tor-tu-ga', 'f'),
  w('🎸', 'gui-ta-rra', 'f'),
  w('🐳', 'ba-lle-na', 'f'),
  w('🧣', 'bu-fan-da', 'f'),
  w('🍎', 'man-za-na', 'f'),
  w('🍌', 'plá-ta-no', 'm'),
  w('🍒', 'ce-re-za', 'f'),
  w('🦒', 'ji-ra-fa', 'f'),
  w('🐝', 'a-be-ja', 'f'),
  w('🐴', 'ca-ba-llo', 'm'),
  w('🐔', 'ga-lli-na', 'f'),
  w('🍪', 'ga-lle-ta', 'f'),
  w('🐜', 'hor-mi-ga', 'f'),
  w('👕', 'ca-mi-se-ta', 'f'),
  w('🦋', 'ma-ri-po-sa', 'f'),
  w('👗', 'ves-ti-do', 'm'),
  w('🚀', 'co-he-te', 'm'),
]
