import { useEffect, useState } from 'react'
import yy from '../../assets/image/yy.jpg'
import ax from '../../assets/image/ax.jpg'
import hat from '../../assets/image/hat.jpg'
import silk from '../../assets/image/silk.jpg'
import textil from '../../assets/image/textil.jpg'
import linen from '../../assets/image/linen.jpg'
import romance from '../../assets/image/romance.jpg'

// Демо-данные магазина-партнёра. Когда появится API магазина, эти массивы придут с сервера.

export type Availability = 'hall' | 'stock' | 'none'

export interface DemoProduct {
  id: string
  name: string
  price: number
  photo: string
  sizes: { label: string; where: Availability }[]
}

export const STORE = { name: 'Магазин-партнёр', room: 4 }

export const PRODUCTS: DemoProduct[] = [
  { id: 'jacket', name: 'Бархатный жакет', price: 12990, photo: textil, sizes: [{ label: 'S', where: 'stock' }, { label: 'M', where: 'hall' }, { label: 'L', where: 'none' }] },
  { id: 'blouse', name: 'Шёлковая блузка', price: 7490, photo: silk, sizes: [{ label: 'S', where: 'hall' }, { label: 'M', where: 'stock' }, { label: 'L', where: 'hall' }] },
  { id: 'belt', name: 'Кожаный ремень', price: 3290, photo: ax, sizes: [{ label: 'один размер', where: 'hall' }] },
  { id: 'dress', name: 'Платье с запахом', price: 9990, photo: romance, sizes: [{ label: 'S', where: 'hall' }, { label: 'M', where: 'hall' }, { label: 'L', where: 'stock' }] },
  { id: 'pearls', name: 'Серьги с жемчугом', price: 2490, photo: yy, sizes: [{ label: 'один размер', where: 'hall' }] },
  { id: 'shirt', name: 'Льняная рубашка', price: 5490, photo: linen, sizes: [{ label: 'S', where: 'none' }, { label: 'M', where: 'hall' }, { label: 'L', where: 'hall' }] },
  { id: 'hat', name: 'Шляпа с полями', price: 4190, photo: hat, sizes: [{ label: 'один размер', where: 'stock' }] },
]

export type StoreLookKey = 'work' | 'evening' | 'daily'

export const STORE_LOOKS: Record<StoreLookKey, { label: string; productIds: string[]; more: string[] }> = {
  work: { label: 'Работа', productIds: ['jacket', 'blouse', 'belt'], more: ['dress', 'shirt', 'pearls'] },
  evening: { label: 'Вечер', productIds: ['dress', 'pearls', 'belt'], more: ['jacket', 'blouse', 'hat'] },
  daily: { label: 'Каждый день', productIds: ['shirt', 'belt', 'hat'], more: ['blouse', 'dress', 'pearls'] },
}

export const WHERE_LABEL: Record<Availability, string> = { hall: 'в зале', stock: 'на складе', none: 'нет' }

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id)

export const formatPrice = (n: number) => `${n.toLocaleString('ru-RU')} ₽`

// === Запрос в примерочную: общий для экрана покупателя и экрана консультанта ===

export type RequestStatus = 'sent' | 'accepted' | 'delivered'

export interface FittingLine {
  productId: string
  size: string
}

export interface FittingRequest {
  room: number
  lines: FittingLine[]
  lookName: string
  comment: string
  status: RequestStatus
  createdAt: string
}

const CART_KEY = 'zm_store_cart'
const REQUEST_KEY = 'zm_store_request'
const EVENT = 'zm-store-change'

const read = <T>(key: string): T | null => {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

const write = (key: string, value: unknown) => {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // нет доступа к хранилищу: демо работает только в памяти вкладки
  }
  window.dispatchEvent(new Event(EVENT))
}

export interface Cart {
  lookName: string
  lines: FittingLine[]
}

export const loadCart = () => read<Cart>(CART_KEY)
export const saveCart = (cart: Cart | null) => write(CART_KEY, cart)
export const loadRequest = () => read<FittingRequest>(REQUEST_KEY)
export const saveRequest = (req: FittingRequest | null) => write(REQUEST_KEY, req)

/** Запрос в примерочную, который обновляется сам, если его поменяли в другой вкладке (экран консультанта) */
export const useFittingRequest = (): [FittingRequest | null, (r: FittingRequest | null) => void] => {
  const [request, setRequest] = useState<FittingRequest | null>(loadRequest)

  useEffect(() => {
    const sync = () => setRequest(loadRequest())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  return [request, saveRequest]
}
