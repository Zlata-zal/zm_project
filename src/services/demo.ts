import type { AuthUser } from './auth'
import type { KibbeResult } from '../pages/test/types'
import type { Look, WardrobeItem } from '../pages/wardrobe/types'
import { aesthetics, bodyTypes, colourSeasons, faceTypes } from '../pages/test/KibbaData'
import silk from '../assets/image/silk.jpg'
import linen from '../assets/image/linen.jpg'
import textil from '../assets/image/textil.jpg'
import hat from '../assets/image/hat.jpg'
import romance from '../assets/image/romance.jpg'
import yy from '../assets/image/yy.jpg'

// Служебный демо-аккаунт: вход без сервера, чтобы смотреть экраны на телефоне и показывать приложение.
// Всё хранится только в браузере этого устройства, к бэкенду демо не обращается.

export const DEMO_USER_ID = 'demo'

const DEMO_KEY = 'zm_demo_since'
const USER_DATA_KEY = 'zm_user_data' // тот же ключ, что в services/auth
const ITEMS_KEY = 'zm_wardrobe_items'
const LOOKS_KEY = 'zm_wardrobe_looks'

/** Кнопки демо видны при `npm run dev` и на сайте по ссылке с ?demo */
export const isDemoAvailable = (): boolean => {
  if (import.meta.env.DEV) return true
  try {
    return new URLSearchParams(window.location.search).has('demo')
  } catch {
    return false
  }
}

export const isDemoUser = (user: AuthUser | null | undefined) => user?.id === DEMO_USER_ID

const demoResult = (): KibbeResult => {
  const body = bodyTypes['dramatic-romantic']
  const colour = colourSeasons.deepAutumn
  return {
    bodyPrimary: 'dramatic',
    bodySecondary: 'romantic',
    bodyTypeName: body.name,
    bodyChapter: body.chapter,
    bodyDescription: body.description,
    bodyTraits: body.traits,
    faceType: 'soft',
    faceTypeName: faceTypes.soft.name,
    faceDescription: faceTypes.soft.description,
    colourSeason: 'deepAutumn',
    colourSeasonName: colour.name,
    colourPalette: colour.palette,
    colourDescription: colour.description,
    aestheticPrimary: 'oldMoney',
    aestheticName: aesthetics.oldMoney.name,
    aestheticDescription: aesthetics.oldMoney.description,
    scores: {},
    layersCompleted: ['body', 'face', 'colour', 'aesthetic'],
    answeredAt: new Date().toISOString(),
  }
}

const demoItems = (): WardrobeItem[] => {
  const at = new Date().toISOString()
  return [
    { id: 'demo_blouse', title: 'Шёлковая блузка', category: 'top', photo: silk, colour: '#e8e0d0', addedAt: at },
    { id: 'demo_trousers', title: 'Льняные брюки', category: 'bottom', photo: linen, colour: '#d8c4a8', addedAt: at },
    { id: 'demo_jacket', title: 'Бархатный жакет', category: 'outerwear', photo: textil, colour: '#5c1e1f', addedAt: at },
    { id: 'demo_dress', title: 'Платье с запахом', category: 'dress', photo: romance, colour: '#963132', addedAt: at },
    { id: 'demo_hat', title: 'Шляпа с полями', category: 'accessory', photo: hat, colour: '#7f4f24', addedAt: at },
    { id: 'demo_pearls', title: 'Серьги с жемчугом', category: 'accessory', photo: yy, colour: '#f2e3e5', addedAt: at },
  ]
}

const demoLooks = (): Look[] => [
  { id: 'demo_look_work', name: 'Работа · зима', itemIds: ['demo_blouse', 'demo_trousers', 'demo_jacket', 'demo_hat'], createdAt: new Date().toISOString() },
]

const readList = <T>(key: string): T[] => {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]') as T[]
  } catch {
    return []
  }
}

/**
 * Входит в демо-аккаунт.
 * filled: с готовым типажом и вещами в гардеробе; иначе чистый аккаунт, чтобы пройти тест с нуля.
 */
export const startDemo = (filled: boolean): AuthUser => {
  const user: AuthUser = {
    id: DEMO_USER_ID,
    email: 'demo@zm.local',
    name: 'Демо',
    kibbeResult: filled ? demoResult() : undefined,
  }
  localStorage.setItem(DEMO_KEY, new Date().toISOString())
  localStorage.setItem(USER_DATA_KEY, JSON.stringify(user))
  if (filled) {
    const items = readList<WardrobeItem>(ITEMS_KEY).filter((i) => !i.id.startsWith('demo_'))
    const looks = readList<Look>(LOOKS_KEY).filter((l) => !l.id.startsWith('demo_'))
    localStorage.setItem(ITEMS_KEY, JSON.stringify([...demoItems(), ...items]))
    localStorage.setItem(LOOKS_KEY, JSON.stringify([...demoLooks(), ...looks]))
  }
  return user
}

/** Демо-пользователь после перезагрузки страницы, если демо было включено */
export const loadDemoUser = (): AuthUser | null => {
  try {
    if (!localStorage.getItem(DEMO_KEY)) return null
    const raw = localStorage.getItem(USER_DATA_KEY)
    const user = raw ? (JSON.parse(raw) as AuthUser) : null
    return isDemoUser(user) ? user : null
  } catch {
    return null
  }
}

/** Выход из демо: убираем демо-вещи и всё, что добавили за время демо */
export const endDemo = () => {
  try {
    const since = localStorage.getItem(DEMO_KEY) ?? ''
    const keep = (id: string, date: string) => !id.startsWith('demo_') && (!since || date < since)
    localStorage.setItem(ITEMS_KEY, JSON.stringify(readList<WardrobeItem>(ITEMS_KEY).filter((i) => keep(i.id, i.addedAt))))
    localStorage.setItem(LOOKS_KEY, JSON.stringify(readList<Look>(LOOKS_KEY).filter((l) => keep(l.id, l.createdAt))))
    localStorage.removeItem(DEMO_KEY)
    localStorage.removeItem(USER_DATA_KEY)
  } catch {
    // нет доступа к хранилищу: чистить нечего
  }
}

/** Результат теста в демо сохраняется только в браузере */
export const saveDemoResult = (user: AuthUser, result: KibbeResult): AuthUser => {
  const updated: AuthUser = { ...user, kibbeResult: result }
  try {
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(updated))
  } catch {
    // без хранилища результат живёт до перезагрузки
  }
  return updated
}
