import type { KibbeResult } from '../test/types'
import type { WardrobeItem } from '../wardrobe/types'
import { SEASONS, SITUATIONS, buildLook, type Season, type Situation } from '../wardrobe/occasions'
import { getStyleGuide } from '../result/styleGuide'

// Ответы ИИ-стилиста по правилам приложения: типаж + сезон + повод + вещи из гардероба.
// Когда подключим языковую модель, этот модуль станет запасным вариантом без сети.

export interface StylistReply {
  text: string
  look?: { name: string; items: WardrobeItem[]; situation: Situation; season: Season }
  suggestTest?: boolean
  suggestWardrobe?: boolean
}

const SITUATION_WORDS: [Situation, RegExp][] = [
  ['work', /работ|офис|собесед|встреч|переговор/i],
  ['date', /свидан|романт/i],
  ['event', /вечер|мероприят|праздник|свадьб|корпоратив|театр|выпускн|день рожд/i],
  ['travel', /поездк|путешеств|отпуск|дорог|самол[её]т|поезд/i],
  ['daily', /каждый день|повседнев|прогулк|учёб|учеб|универ/i],
]

const SEASON_WORDS: [Season, RegExp][] = [
  ['winter', /зим|холод|мороз|снег|−\s?\d|-\s?\d{2}/i],
  ['spring', /весн/i],
  ['summer', /лет[оа]|жар|пляж/i],
  ['autumn', /осен|дожд|слякот/i],
]

const seasonNow = (): Season => {
  const m = new Date().getMonth()
  if (m === 11 || m <= 1) return 'winter'
  if (m <= 4) return 'spring'
  if (m <= 7) return 'summer'
  return 'autumn'
}

export const detect = (question: string): { situation: Situation; season: Season } => ({
  situation: SITUATION_WORDS.find(([, re]) => re.test(question))?.[0] ?? 'daily',
  season: SEASON_WORDS.find(([, re]) => re.test(question))?.[0] ?? seasonNow(),
})

export const answer = (question: string, result: KibbeResult | undefined, items: WardrobeItem[], variant = 0): StylistReply => {
  const { situation, season } = detect(question)
  const sit = SITUATIONS.find((s) => s.value === situation) ?? SITUATIONS[0]
  const sea = SEASONS.find((s) => s.value === season) ?? SEASONS[0]
  const guide = getStyleGuide(result?.bodyPrimary, result?.bodySecondary)

  const parts: string[] = []
  if (result && guide) {
    parts.push(`Для ${result.bodyTypeName} работают ${guide.good[0]} и ${guide.good[1]}.`)
    parts.push(`Повод «${sit.label.toLowerCase()}»: ${sit.tip}.`)
    parts.push(`Сезон ${sea.low}: ${sea.tip}.`)
    if (result.colourSeasonName) parts.push(`Цвета бери из палитры ${result.colourSeasonName}.`)
    parts.push(`Чего избегать: ${guide.avoid[0]}.`)
  } else {
    parts.push(`Повод «${sit.label.toLowerCase()}»: ${sit.tip}. Сезон ${sea.low}: ${sea.tip}.`)
    parts.push('Совет пока общий: после теста подскажу силуэты и цвета именно под тебя.')
  }

  const lookItems = buildLook(items, season, situation, variant)
  if (lookItems.length >= 2) {
    return {
      text: parts.join(' '),
      look: { name: `${sit.label} · ${sea.low}`, items: lookItems, situation, season },
      suggestTest: !result,
    }
  }

  if (items.length < 3) parts.push('Добавь в гардероб пару вещей, и я соберу образ из твоего.')
  return { text: parts.join(' '), suggestTest: !result, suggestWardrobe: items.length < 3 }
}
