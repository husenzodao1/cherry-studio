import type { IconName } from './components/Icon'

/** Each school's sign: a line icon of its subject (no 3D pictures). */
export const SCHOOL_ICON: Record<string, IconName> = {
  'marifati-dini': 'mosque',
  'odob-va-akhloq': 'hand-heart',
  'farhangi-tojik': 'mountain-snow',
  'oila-va-munosibatho': 'house-heart',
  'ilm-va-salomati': 'heart-pulse',
  'rushdi-shakhsiyat': 'sprout',
  'zindagii-muosir': 'rocket',
  'odobi-umumi': 'graduation-cap',
  'pisar-dar-jamiyat': 'users',
  'khislathoi-mardona': 'shield-check',
  'farhangi-tojik-pisaron': 'mountain-snow',
  'zamoni-muosir': 'rocket',
  'odobi-oiladori': 'house',
  'sakhtihoi-hayot': 'lighthouse'
}
/** words in a school's name, for a school the panel added later */
const BY_WORD: [RegExp, IconName][] = [
  [/дин|ислом|қуръон|намоз|рел/i, 'mosque'], [/одоб|ахлоқ|эт/i, 'hand-heart'], [/фарҳанг|таърих|культур/i, 'mountain-snow'],
  [/оила|хона|семь/i, 'house-heart'], [/саломат|тиб|илм|здоров|наук/i, 'heart-pulse'], [/рушд|шахсият|рост|личн/i, 'sprout'],
  [/муосир|замон|технол|соврем/i, 'rocket'], [/ҷамъият|общест/i, 'users'], [/мардона|хислат|характер/i, 'shield-check'],
  [/сахтӣ|ҳаёт|трудн|жизн/i, 'lighthouse'], [/забон|язык/i, 'languages'], [/санъат|искусс/i, 'palette']
]
export function schoolIcon(slug: string, title = ''): IconName {
  return SCHOOL_ICON[slug] ?? BY_WORD.find(([re]) => re.test(title))?.[1] ?? 'book-open-text'
}
