import React, { useEffect, useMemo, useState } from 'react'
import styles from './WardrobePage.module.scss'
import type { AuthUser } from '../../widgets/auth/AuthModal'
import type { WardrobeCategory, WardrobeItem, Look } from './types'
import { categoryLabels, categoryLabelsSingular } from './types'
import { getItems, saveItem, deleteItem, getLooks, saveLook, deleteLook } from './wardrobeStorage'
import AddItemModal from './AddItemModal'
import { SEASONS, SITUATIONS, buildLook, type Season, type Situation } from './occasions'
import { plural } from '../../shared/lib/plural'
import { Button, CloseIcon, IconButton, PlusIcon, SegmentedControl, SparkleIcon } from '../../shared/ui'

interface WardrobePageProps {
  user: AuthUser | null
  onAskAssistant: () => void
  onStartTest: () => void
}

type Filter = 'all' | WardrobeCategory

// Сезон по текущему месяцу: декабрь–февраль зима и т.д.
const currentSeason = (): Season => {
  const m = new Date().getMonth()
  if (m === 11 || m <= 1) return 'winter'
  if (m <= 4) return 'spring'
  if (m <= 7) return 'summer'
  return 'autumn'
}

const WardrobePage: React.FC<WardrobePageProps> = ({ user, onAskAssistant, onStartTest }) => {
  const [items, setItems] = useState<WardrobeItem[]>([])
  const [looks, setLooks] = useState<Look[]>([])
  const [season, setSeason] = useState<Season>(currentSeason)
  const [situation, setSituation] = useState<Situation>('work')
  const [variant, setVariant] = useState(0)
  const [filter, setFilter] = useState<Filter>('all')
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<WardrobeItem | null>(null)
  const [savedNote, setSavedNote] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([getItems(), getLooks()]).then(([loadedItems, loadedLooks]) => {
      setItems(loadedItems)
      setLooks(loadedLooks)
    })
  }, [])

  const seasonInfo = SEASONS.find((s) => s.value === season) ?? SEASONS[0]
  const situationInfo = SITUATIONS.find((s) => s.value === situation) ?? SITUATIONS[0]
  const lookItems = useMemo(() => buildLook(items, season, situation, variant), [items, season, situation, variant])
  const lookName = `${situationInfo.label} · ${seasonInfo.low}`

  const categoriesInUse = (Object.keys(categoryLabels) as WardrobeCategory[]).filter((c) => items.some((i) => i.category === c))
  const filteredItems = filter === 'all' ? items : items.filter((i) => i.category === filter)
  const typeName = user?.kibbeResult?.bodyTypeName

  const handleSaveItem = async (data: Omit<WardrobeItem, 'id' | 'addedAt'>) => {
    const newItem = await saveItem(data)
    setItems((prev) => [...prev, newItem])
    setIsAddOpen(false)
  }

  const handleDeleteItem = async (id: string) => {
    await deleteItem(id)
    setItems((prev) => prev.filter((i) => i.id !== id))
    setSelectedItem(null)
  }

  const handleSaveLook = async () => {
    if (lookItems.length < 2) return
    const look = await saveLook({
      name: lookName,
      description: `${situationInfo.tip}; ${seasonInfo.tip}`,
      itemIds: lookItems.map((i) => i.id),
    })
    setLooks((prev) => [...prev, look])
    setSavedNote(`Образ «${lookName}» сохранён`)
    window.setTimeout(() => setSavedNote(null), 2500)
  }

  const handleDeleteLook = async (id: string) => {
    await deleteLook(id)
    setLooks((prev) => prev.filter((l) => l.id !== id))
  }

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <p className={styles.eyebrow}>твоё ателье</p>
        <h1 className={styles.title}>Гардероб</h1>
        {typeName ? (
          <p className={styles.sub}>
            подобрано для <b>{typeName}</b>
          </p>
        ) : (
          <button type="button" className={styles.subLink} onClick={onStartTest}>
            Пройди тест, чтобы образы учитывали твой типаж
          </button>
        )}
      </header>

      <div className={styles.columns}>
        {/* Подбор образа: сезон × ситуация */}
        <section className={styles.picker} aria-label="Подбор образа">
          <SegmentedControl
            options={SEASONS.map((s) => ({ value: s.value, label: s.label }))}
            value={season}
            onChange={(v) => {
              setSeason(v)
              setVariant(0)
            }}
            ariaLabel="Сезон"
          />

          <div className={styles.situations} role="radiogroup" aria-label="Ситуация">
            {SITUATIONS.map((s) => (
              <button
                key={s.value}
                type="button"
                role="radio"
                aria-checked={situation === s.value}
                className={situation === s.value ? `${styles.situation} ${styles.situationOn}` : styles.situation}
                onClick={() => {
                  setSituation(s.value)
                  setVariant(0)
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={s.icon} />
                </svg>
                {s.label}
              </button>
            ))}
          </div>

          <article className={styles.lookCard}>
            <div className={styles.lookHead}>
              <h2 className={styles.lookTitle}>{lookName}</h2>
              <p className={styles.lookTip}>
                {situationInfo.tip}. Сезон: {seasonInfo.tip}.
              </p>
            </div>

            {lookItems.length >= 2 ? (
              <div className={styles.lookItems}>
                {lookItems.map((item) => (
                  <button key={item.id} type="button" className={styles.lookItem} onClick={() => setSelectedItem(item)}>
                    <span className={styles.lookPhoto} style={{ background: `${item.colour}1f` }}>
                      <img src={item.photo} alt="" />
                    </span>
                    <span className={styles.lookItemName}>{item.title}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className={styles.lookEmpty}>
                Добавь хотя бы верх и низ или платье, и здесь появится образ из твоих вещей.
              </p>
            )}

            <div className={styles.lookActions}>
              {lookItems.length >= 2 ? (
                <>
                  <Button onClick={handleSaveLook} className={styles.grow}>
                    Сохранить образ
                  </Button>
                  <IconButton label="Другой вариант" icon={<span className={styles.shuffle}>↻</span>} tone="surface" onClick={() => setVariant((v) => v + 1)} />
                </>
              ) : (
                <Button onClick={() => setIsAddOpen(true)} className={styles.grow}>
                  Добавить вещь
                </Button>
              )}
            </div>
            <button type="button" className={styles.askLink} onClick={onAskAssistant}>
              <SparkleIcon size={16} /> Спросить ИИ-стилиста про этот повод
            </button>
            {savedNote && (
              <p className={styles.toast} role="status">
                {savedNote}
              </p>
            )}
          </article>
        </section>

        {/* Все вещи */}
        <section className={styles.collection} aria-label="Все вещи">
          <div className={styles.sectionHead}>
            <h2 className={styles.sectionTitle}>
              Весь гардероб <span>{items.length} {plural(items.length, 'вещь', 'вещи', 'вещей')}</span>
            </h2>
            <Button onClick={() => setIsAddOpen(true)} iconRight={<PlusIcon size={16} />}>
              Добавить
            </Button>
          </div>

          {categoriesInUse.length > 1 && (
            <div className={styles.filters} role="radiogroup" aria-label="Категория">
              {(['all', ...categoriesInUse] as Filter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={filter === f}
                  className={filter === f ? `${styles.filter} ${styles.filterOn}` : styles.filter}
                  onClick={() => setFilter(f)}
                >
                  {f === 'all' ? 'все' : categoryLabels[f]}
                </button>
              ))}
            </div>
          )}

          {items.length === 0 ? (
            <button type="button" className={styles.emptyCard} onClick={() => setIsAddOpen(true)}>
              <span className={styles.emptyIcon}>
                <PlusIcon size={22} />
              </span>
              <b>Добавь первую вещь</b>
              <small>Сфотографируй её на ровном фоне, остальное сделаем сами</small>
            </button>
          ) : (
            <div className={styles.grid}>
              {filteredItems.map((item) => (
                <button key={item.id} type="button" className={styles.tile} onClick={() => setSelectedItem(item)}>
                  <span className={styles.tilePhoto} style={{ background: `${item.colour}1f` }}>
                    <img src={item.photo} alt="" />
                    {item.isRecommendation && <span className={styles.tileTag}>рекомендация</span>}
                  </span>
                  <span className={styles.tileName}>{item.title}</span>
                  <span className={styles.tileMeta}>{categoryLabelsSingular[item.category]}</span>
                </button>
              ))}
            </div>
          )}

          {looks.length > 0 && (
            <>
              <div className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>
                  Сохранённые образы <span>{looks.length}</span>
                </h2>
              </div>
              <div className={styles.looks}>
                {looks.map((look) => (
                  <article key={look.id} className={styles.savedLook}>
                    <div className={styles.savedThumbs}>
                      {look.itemIds.slice(0, 4).map((id) => {
                        const item = items.find((it) => it.id === id)
                        return <span key={id} className={styles.savedThumb}>{item && <img src={item.photo} alt="" />}</span>
                      })}
                    </div>
                    <div className={styles.savedInfo}>
                      <b>{look.name}</b>
                      <small>
                        {look.itemIds.length} {plural(look.itemIds.length, 'вещь', 'вещи', 'вещей')}
                      </small>
                    </div>
                    <IconButton label={`Удалить образ ${look.name}`} icon={<CloseIcon size={16} />} tone="surface" onClick={() => handleDeleteLook(look.id)} />
                  </article>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {isAddOpen && <AddItemModal onClose={() => setIsAddOpen(false)} onSave={handleSaveItem} />}

      {selectedItem && <ItemSheet item={selectedItem} onClose={() => setSelectedItem(null)} onDelete={handleDeleteItem} />}
    </div>
  )
}

// Карточка вещи: нижний лист на телефоне, окно на компьютере
const ItemSheet: React.FC<{ item: WardrobeItem; onClose: () => void; onDelete: (id: string) => void }> = ({ item, onClose, onDelete }) => {
  const [confirming, setConfirming] = useState(false)

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-label={item.title} onClick={(e) => e.stopPropagation()}>
        <div className={styles.sheetPhoto} style={{ background: `${item.colour}22` }}>
          <img src={item.photo} alt={item.title} />
          <IconButton label="Закрыть" icon={<CloseIcon />} onClick={onClose} className={styles.sheetClose} />
        </div>
        <div className={styles.sheetBody}>
          <p className={styles.eyebrow}>{categoryLabelsSingular[item.category]}</p>
          <h2 className={styles.sheetTitle}>{item.title}</h2>
          <dl className={styles.meta}>
            {item.brand && (
              <div>
                <dt>Бренд</dt>
                <dd>{item.brand}</dd>
              </div>
            )}
            <div>
              <dt>Цвет</dt>
              <dd>
                <span className={styles.colourDot} style={{ background: item.colour }} /> {item.colour.toUpperCase()}
              </dd>
            </div>
            {item.notes && (
              <div>
                <dt>Заметка</dt>
                <dd>{item.notes}</dd>
              </div>
            )}
          </dl>
          <button
            type="button"
            className={confirming ? `${styles.delete} ${styles.deleteConfirm}` : styles.delete}
            onClick={() => (confirming ? onDelete(item.id) : setConfirming(true))}
          >
            {confirming ? 'Точно удалить? Нажми ещё раз' : 'Удалить из гардероба'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default WardrobePage
