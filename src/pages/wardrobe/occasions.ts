import type { WardrobeCategory, WardrobeItem } from './types'

export type Season = 'winter' | 'spring' | 'summer' | 'autumn'
export type Situation = 'daily' | 'work' | 'event' | 'date' | 'travel'

export const SEASONS: { value: Season; label: string; low: string; tip: string }[] = [
  { value: 'winter', label: 'Зима', low: 'зима', tip: 'слои и тёплые фактуры: кашемир, шерсть, длинное пальто' },
  { value: 'spring', label: 'Весна', low: 'весна', tip: 'лёгкие слои, тренч и шёлк' },
  { value: 'summer', label: 'Лето', low: 'лето', tip: 'лён, хлопок и струящиеся ткани' },
  { value: 'autumn', label: 'Осень', low: 'осень', tip: 'глубокие оттенки, твид и кожа' },
]

// icon: путь SVG 24×24 в стиле остальных иконок
export const SITUATIONS: { value: Situation; label: string; icon: string; tip: string }[] = [
  { value: 'daily', label: 'Каждый день', icon: 'M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 4h-2', tip: 'удобная база и один акцент' },
  { value: 'work', label: 'Работа', icon: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', tip: 'жакет или блузка, спокойная палитра' },
  { value: 'event', label: 'Мероприятие', icon: 'M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v7M8 21h8', tip: 'платье или костюм и выразительная деталь' },
  { value: 'date', label: 'Свидание', icon: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z', tip: 'мягкие фактуры и цвет из твоей палитры' },
  { value: 'travel', label: 'Путешествие', icon: 'M6 7h12v13H6zM9 7V4h6v3M10 11v5M14 11v5', tip: 'немнущиеся ткани и слои' },
]

const byCategory = (items: WardrobeItem[], cat: WardrobeCategory) => items.filter((i) => i.category === cat)

/**
 * Собирает образ из вещей пользователя под сезон и ситуацию.
 * Простые правила, без ИИ: платье или верх с низом, верхняя одежда в холодный сезон, обувь и аксессуар.
 * variant сдвигает выбор, чтобы «Другой вариант» давал новую комбинацию.
 */
export const buildLook = (items: WardrobeItem[], season: Season, situation: Situation, variant: number): WardrobeItem[] => {
  const pick = (list: WardrobeItem[], shift = 0) => (list.length ? list[(variant + shift) % list.length] : undefined)
  const own = items.filter((i) => !i.isRecommendation)
  const pool = own.length >= 2 ? own : items

  const dresses = byCategory(pool, 'dress')
  const tops = byCategory(pool, 'top')
  const bottoms = byCategory(pool, 'bottom')
  const preferDress = situation === 'event' || situation === 'date'

  const look: (WardrobeItem | undefined)[] = []
  if (dresses.length && (preferDress || !tops.length || !bottoms.length)) {
    look.push(pick(dresses))
  } else {
    look.push(pick(tops), pick(bottoms, 1))
  }
  if (season === 'winter' || season === 'autumn' || situation === 'work') {
    look.push(pick(byCategory(pool, 'outerwear'), 2))
  }
  look.push(pick(byCategory(pool, 'shoes'), 3), pick(byCategory(pool, 'accessory'), 4))

  return look.filter((i): i is WardrobeItem => Boolean(i))
}
