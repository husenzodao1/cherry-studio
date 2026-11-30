import { describe, expect, it } from 'vitest'

import { emptyProgress, mergeProgress, ProgressData } from '@/lib/progress'
import { learnerNote } from '@/server/mahliyo'
import { DEFAULT_STRINGS } from '@/web/i18n'
import { BOY_STRINGS } from '@/web/locales/boy'
import { girlyChanged, type AiTurn } from '@/web/offline/mahliyo'

describe("boys' mode", () => {
  it('has a boy word only for texts that exist, with the same placeholders', () => {
    const tg = DEFAULT_STRINGS.tg as Record<string, string>
    const holes = (s: string) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort().join()
    for (const [locale, words] of Object.entries(BOY_STRINGS)) {
      for (const [key, value] of Object.entries(words)) {
        expect(tg[key], `${locale} ${key}`).toBeTruthy()
        expect(holes(value!), `${locale} ${key}`).toBe(holes(tg[key]))
      }
    }
    expect(BOY_STRINGS.tg['home.seven_schools']).toBe('7 мактаби писар')
  })

  it('no girl-only words in the boys texts of Tajik, Russian and English', () => {
    for (const locale of ['tg', 'ru', 'en'] as const) {
      // (the share text names the app as for boys and girls)
      for (const [key, v] of Object.entries(BOY_STRINGS[locale]).filter(([k]) => k !== 'share.text')) expect(v, key).not.toMatch(/дугона|духтар(?!она)|малика|подруг|девуш|girl(?!s\b)|🌸|💕|🎀|💖|🌷|💐/i)
    }
  })

  it('keeps the gender with the profile, and merges it', () => {
    const boy = ProgressData.parse({ ...emptyProgress(), gender: 'boy' })
    expect(boy.gender).toBe('boy')
    expect(mergeProgress(emptyProgress(), boy).gender).toBe('boy')
    expect(() => ProgressData.parse({ ...emptyProgress(), gender: 'other' })).toThrow()
  })

  it('tells Mahliyo to speak to a boy as a young man (and keeps the girls\' mode warm for him)', () => {
    expect(learnerNote({ gender: 'boy' })).toMatch(/THE LEARNER IS A BOY/)
    expect(learnerNote({ gender: 'boy' })).not.toMatch(/GIRLY/)
    const girly = learnerNote({ gender: 'boy', mode: 'girly' })
    expect(girly).toMatch(/turned on the warm "girly"/)
    expect(learnerNote({})).not.toMatch(/BOY/)
  })

  it('marks where the girls\' mode was turned on and off in a chat', () => {
    const q = (girly?: boolean): AiTurn => ({ role: 'user', content: 'q', at: '', ...(girly ? { girly } : {}) })
    const a: AiTurn = { role: 'assistant', content: 'a', at: '' }
    const turns = [q(), a, q(true), a, q(true), a, q(), a]
    expect(turns.map((_, i) => (turns[i].role === 'user' ? girlyChanged(turns, i) : 'x'))).toEqual([null, 'x', true, 'x', null, 'x', false, 'x'])
    expect(girlyChanged([q(true)], 0)).toBe(true)
  })
})

describe('boys\' pictures and words of the day', () => {
  it('every school has a line icon of its subject; within one audience none repeats', async () => {
    const { schoolIcon } = await import('@/web/art')
    const boys = ['odobi-umumi', 'pisar-dar-jamiyat', 'khislathoi-mardona', 'farhangi-tojik-pisaron', 'zamoni-muosir', 'odobi-oiladori', 'sakhtihoi-hayot']
    const girls = ['marifati-dini', 'odob-va-akhloq', 'farhangi-tojik', 'oila-va-munosibatho', 'ilm-va-salomati', 'rushdi-shakhsiyat', 'zindagii-muosir']
    for (const list of [boys, girls]) expect(new Set(list.map((s) => schoolIcon(s))).size).toBe(list.length)
    expect(schoolIcon('new-one', 'Забони англисӣ')).toBe('languages')
    expect(schoolIcon('new-two', 'Something else')).toBe('book-open-text')
  })
  it('poems to girls are known as such; others are not', async () => {
    const { GIRLS_WORDS } = await import('@/web/components/WordsOfDay')
    expect(GIRLS_WORDS.test('Ты не из тех луноликих, что перед влюблённым кокетничают… Ты выше всех красавиц')).toBe(true)
    expect(GIRLS_WORDS.test('Духтарам, дониш зевари туст')).toBe(true)
    expect(GIRLS_WORDS.test('Знание — сила, которую никто у тебя не отнимет.')).toBe(false)
    expect(GIRLS_WORDS.test('Дониш — нурест, ки роҳро равшан мекунад.')).toBe(false)
  })
})
