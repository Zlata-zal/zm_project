import { useState } from 'react'
import type { AuthUser } from '../../services/auth'
import { ArrowRightIcon, Button, SegmentedControl, StoreIcon, TopBar } from '../../shared/ui'
import { things } from '../../shared/lib/plural'
import { PRODUCTS, STORE, STORE_LOOKS, WHERE_LABEL, formatPrice, productById, saveCart, type StoreLookKey } from './storeDemo'
import styles from './Store.module.scss'

interface StorePageProps {
  user: AuthUser | null
  onBack: () => void
  onBringToRoom: () => void
}

/** Стилист в примерочной: образы из наличия магазина под типаж и размер (демо) */
const StorePage = ({ user, onBack, onBringToRoom }: StorePageProps) => {
  const [lookKey, setLookKey] = useState<StoreLookKey>('work')
  // Выбранный размер по каждой вещи; по умолчанию M или первый доступный
  const [sizes, setSizes] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {}
    PRODUCTS.forEach((p) => {
      const m = p.sizes.find((s) => s.label === 'M' && s.where !== 'none')
      init[p.id] = (m ?? p.sizes.find((s) => s.where !== 'none') ?? p.sizes[0]).label
    })
    return init
  })
  const [picked, setPicked] = useState<Record<string, boolean>>({})

  const look = STORE_LOOKS[lookKey]
  const lookProducts = look.productIds.map(productById).filter((p): p is NonNullable<typeof p> => Boolean(p))
  const moreProducts = look.more.map(productById).filter((p): p is NonNullable<typeof p> => Boolean(p))
  const typeName = user?.kibbeResult?.bodyTypeName

  // В примерочную идут вещи образа (кроме снятых) и отмеченные из «ещё в наличии»
  const isOn = (id: string, inLook: boolean) => picked[id] ?? inLook
  const chosen = [...lookProducts.filter((p) => isOn(p.id, true)), ...moreProducts.filter((p) => isOn(p.id, false))]
  const total = chosen.reduce((sum, p) => sum + p.price, 0)

  const bring = () => {
    saveCart({ lookName: look.label, lines: chosen.map((p) => ({ productId: p.id, size: sizes[p.id] })) })
    onBringToRoom()
  }

  return (
    <section className={styles.screen}>
      <div className={styles.inner}>
        <TopBar onBack={onBack} />

        <header className={styles.storeHead}>
          <span className={styles.storeIcon}>
            <StoreIcon />
          </span>
          <div>
            <p className={styles.eyebrow}>
              {STORE.name} · подключено по QR · демо
            </p>
            <h1 className={styles.title}>Примерочная №{STORE.room}</h1>
          </div>
        </header>

        <p className={styles.lead}>
          Образы из наличия{typeName ? ` под ${typeName}` : ''} и твой размер
        </p>

        <SegmentedControl
          options={(Object.keys(STORE_LOOKS) as StoreLookKey[]).map((k) => ({ value: k, label: STORE_LOOKS[k].label }))}
          value={lookKey}
          onChange={(k) => {
            setLookKey(k)
            setPicked({})
          }}
          ariaLabel="Повод"
        />

        <article className={styles.lookCard}>
          <div className={styles.lookHead}>
            <b>Образ «{look.label}»</b>
            <small>{things(lookProducts.length)} · выбери размер</small>
          </div>
          {lookProducts.map((p) => (
            <ProductRow
              key={p.id}
              product={p}
              size={sizes[p.id]}
              on={isOn(p.id, true)}
              onSize={(s) => setSizes((prev) => ({ ...prev, [p.id]: s }))}
              onToggle={() => setPicked((prev) => ({ ...prev, [p.id]: !isOn(p.id, true) }))}
            />
          ))}
        </article>

        <h2 className={styles.sectionTitle}>Ещё в наличии для тебя</h2>
        <div className={styles.more}>
          {moreProducts.map((p) => {
            const on = isOn(p.id, false)
            return (
              <button
                key={p.id}
                type="button"
                className={on ? `${styles.moreCard} ${styles.moreCardOn}` : styles.moreCard}
                aria-pressed={on}
                onClick={() => setPicked((prev) => ({ ...prev, [p.id]: !on }))}
              >
                <img src={p.photo} alt="" />
                <span className={styles.moreName}>{p.name}</span>
                <span className={styles.morePrice}>{on ? 'в примерочную' : formatPrice(p.price)}</span>
              </button>
            )
          })}
        </div>
      </div>

      <footer className={styles.bottom}>
        <div className={styles.bottomInner}>
          <span className={styles.summary}>
            <b>{things(chosen.length)}</b>
            <small>{formatPrice(total)}</small>
          </span>
          <Button size="lg" onClick={bring} disabled={chosen.length === 0} iconRight={<ArrowRightIcon />} className={styles.bottomBtn}>
            Принести в примерочную
          </Button>
        </div>
      </footer>
    </section>
  )
}

const ProductRow = ({
  product,
  size,
  on,
  onSize,
  onToggle,
}: {
  product: (typeof PRODUCTS)[number]
  size: string
  on: boolean
  onSize: (s: string) => void
  onToggle: () => void
}) => {
  const current = product.sizes.find((s) => s.label === size)
  return (
    <div className={on ? styles.product : `${styles.product} ${styles.productOff}`}>
      <img src={product.photo} alt="" className={styles.productPhoto} />
      <div className={styles.productBody}>
        <div className={styles.productTop}>
          <b>{product.name}</b>
          <button type="button" className={styles.toggle} aria-pressed={on} onClick={onToggle}>
            {on ? 'убрать' : 'вернуть'}
          </button>
        </div>
        <span className={styles.productMeta}>
          {formatPrice(product.price)}
          {current && current.where !== 'none' ? ` · ${WHERE_LABEL[current.where]}` : ''}
        </span>
        {product.sizes.length > 1 ? (
          <div className={styles.sizes} role="radiogroup" aria-label={`Размер: ${product.name}`}>
            {product.sizes.map((s) => (
              <button
                key={s.label}
                type="button"
                role="radio"
                aria-checked={size === s.label}
                disabled={s.where === 'none' || !on}
                className={size === s.label ? `${styles.size} ${styles.sizeOn}` : styles.size}
                onClick={() => onSize(s.label)}
              >
                {s.label}
              </button>
            ))}
          </div>
        ) : (
          <span className={styles.oneSize}>один размер</span>
        )}
      </div>
    </div>
  )
}

export default StorePage
