import type { KibbeBase } from '../test/types'

export interface StyleGuide {
  /** Что идёт: силуэты и детали */
  good: string[]
  /** Чего избегать */
  avoid: string[]
  /** Ткани и фактуры */
  fabrics: string[]
}

// Подсказки по пяти базовым линиям Кибби
export const STYLE_GUIDE: Record<KibbeBase, StyleGuide> = {
  dramatic: {
    good: ['длинная вертикаль', 'чёткие плечи и острые линии', 'монохром от головы до пят', 'макси и миди с разрезом'],
    avoid: ['мелкие рюши и оборки', 'короткие объёмные вещи', 'мелкий принт'],
    fabrics: ['плотный шёлк', 'кожа', 'гладкая шерсть', 'креп'],
  },
  natural: {
    good: ['свободный крой', 'расслабленные плечи', 'слои и оверсайз', 'прямые брюки и юбки'],
    avoid: ['жёсткая посадка по фигуре', 'острые геометричные детали', 'тугие пояса'],
    fabrics: ['лён', 'хлопок', 'крупная вязка', 'замша', 'твид'],
  },
  classic: {
    good: ['симметрия и баланс', 'полуприлегающий крой', 'длина до колена', 'аккуратные лацканы'],
    avoid: ['экстремальный оверсайз', 'резкая асимметрия', 'много акцентов сразу'],
    fabrics: ['костюмная шерсть', 'кашемир', 'шёлк средней плотности', 'джерси'],
  },
  romantic: {
    good: ['талия под ремень', 'мягкие драпировки и запах', 'округлые вырезы', 'струящиеся юбки'],
    avoid: ['жёсткий прямой крой', 'острые плечи', 'грубые фактуры'],
    fabrics: ['шёлк', 'бархат', 'шифон', 'тонкий трикотаж', 'кружево'],
  },
  gamine: {
    good: ['укороченные жакеты', 'контрастные детали', 'короткие длины', 'чёткая посадка'],
    avoid: ['длинные бесформенные вещи', 'сплошной монохром без акцентов', 'тяжёлые драпировки'],
    fabrics: ['плотный хлопок', 'деним', 'твид', 'кожа', 'принтованный трикотаж'],
  },
}

// Вторая линия (у смешанных типажей) добавляет свои сильные стороны и снимает часть запретов
export const getStyleGuide = (primary?: KibbeBase, secondary?: KibbeBase): StyleGuide | null => {
  const base = primary ? STYLE_GUIDE[primary] : undefined
  if (!base) return null
  const extra = secondary ? STYLE_GUIDE[secondary] : undefined
  if (!extra) return base
  const uniq = (list: string[]) => Array.from(new Set(list))
  return {
    good: uniq([...base.good.slice(0, 3), ...extra.good.slice(0, 2)]),
    avoid: base.avoid.slice(0, 3),
    fabrics: uniq([...base.fabrics.slice(0, 2), ...extra.fabrics.slice(0, 2)]),
  }
}
