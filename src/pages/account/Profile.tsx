import React, { useEffect, useState } from 'react'
import styles from './Profile.module.scss'
import type { AuthUser } from '../../widgets/auth/AuthModal'
import type { Look, WardrobeItem } from '../wardrobe/types'
import { getItems, getLooks } from '../wardrobe/wardrobeStorage'
import { isDemoUser } from '../../services/demo'
import { ArrowRightIcon, Button, CheckIcon, ChevronRightIcon, SparkleIcon, StoreIcon } from '../../shared/ui'

export interface ProfileProps {
  user: AuthUser
  onLogout: () => void
  onOpenWardrobe: () => void
  onOpenResult: () => void
  onRefine: () => void
  onAskAssistant: () => void
  onOpenStore: () => void
}

const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi']

const Profile: React.FC<ProfileProps> = ({ user, onLogout, onOpenWardrobe, onOpenResult, onRefine, onAskAssistant, onOpenStore }) => {
  const [items, setItems] = useState<WardrobeItem[]>([])
  const [looks, setLooks] = useState<Look[]>([])

  useEffect(() => {
    Promise.all([getItems(), getLooks()]).then(([i, l]) => {
      setItems(i)
      setLooks(l)
    })
  }, [])

  const result = user.kibbeResult
  const name = user.name?.trim() || user.email.split('@')[0]
  const initial = name.charAt(0).toUpperCase()
  const layersDone = result?.layersCompleted?.length ?? 0

  // Путь из шести этапов: что сделано и что дальше
  const steps = [
    { label: 'Аккаунт', done: true, next: '' },
    { label: 'Тест', done: Boolean(result), next: 'Пройди тест: 28 вопросов о фигуре, лице, цвете и стиле' },
    { label: 'Типаж', done: Boolean(result), next: 'Открой свой типаж и посмотри, какие силуэты тебе идут' },
    { label: 'Гардероб', done: items.length >= 3, next: 'Добавь хотя бы три вещи, и ZM соберёт из них образы' },
    { label: 'Образы', done: looks.length >= 1, next: 'Сохрани первый образ под сезон и ситуацию' },
    { label: 'Капсула', done: looks.length >= 5, next: 'Собери пять образов: это твоя капсула на каждый день' },
  ]
  const doneCount = steps.filter((s) => s.done).length
  const nextStep = steps.find((s) => !s.done)

  const handleNext = () => {
    if (!result) onRefine()
    else onOpenWardrobe()
  }

  return (
    <div className={styles.page}>
      <section className={styles.card}>
        <div className={styles.identity}>
          <span className={styles.avatar}>{initial}</span>
          <div className={styles.who}>
            <h1 className={styles.name}>{name}</h1>
            <p className={styles.email}>{user.email}</p>
            {isDemoUser(user) && <span className={styles.demoBadge}>демо · данные только на этом устройстве</span>}
          </div>
        </div>

        {result ? (
          <button type="button" className={styles.typeRow} onClick={onOpenResult}>
            <span className={styles.typeChips}>
              <span className={`${styles.tag} ${styles.tagWine}`}>{result.bodyTypeName}</span>
              {result.colourSeasonName && <span className={styles.tag}>{result.colourSeasonName}</span>}
              {result.aestheticName && <span className={styles.tag}>{result.aestheticName}</span>}
            </span>
            <ChevronRightIcon />
          </button>
        ) : (
          <p className={styles.noType}>Типаж появится после теста</p>
        )}

        <div className={styles.stats}>
          <div className={styles.stat}>
            <b>{items.length}</b>
            <span>вещей</span>
          </div>
          <div className={styles.stat}>
            <b>{looks.length}</b>
            <span>образов</span>
          </div>
          <div className={styles.stat}>
            <b>{layersDone}/4</b>
            <span>частей теста</span>
          </div>
        </div>
      </section>

      <div className={styles.columns}>
        <section className={styles.journey} aria-label="Твой путь">
          <div className={styles.journeyHead}>
            <h2 className={styles.sectionTitle}>Твой путь</h2>
            <span className={styles.journeyCount}>
              пройдено {doneCount} из {steps.length}
            </span>
          </div>
          <ol className={styles.steps}>
            {steps.map((s, i) => {
              const isNext = s === nextStep
              return (
                <li key={s.label} className={s.done ? `${styles.step} ${styles.stepDone}` : isNext ? `${styles.step} ${styles.stepNext}` : styles.step}>
                  <span className={styles.stepDot}>{s.done ? <CheckIcon size={12} /> : ROMAN[i]}</span>
                  <span className={styles.stepLabel}>{s.label}</span>
                </li>
              )
            })}
          </ol>

          {nextStep ? (
            <div className={styles.nextCard}>
              <p className={styles.nextEyebrow}>Следующий этап · {nextStep.label.toLowerCase()}</p>
              <p className={styles.nextText}>{nextStep.next}</p>
              <Button onClick={handleNext} iconRight={<ArrowRightIcon />}>
                {!result ? 'Пройти тест' : 'Открыть гардероб'}
              </Button>
            </div>
          ) : (
            <div className={styles.nextCard}>
              <p className={styles.nextEyebrow}>Все этапы пройдены</p>
              <p className={styles.nextText}>Попроси ИИ-стилиста собрать образ на новый повод</p>
            </div>
          )}
        </section>

        <section className={styles.side}>
          <div className={styles.sectionRow}>
            <h2 className={styles.sectionTitle}>Сохранённые образы</h2>
            {looks.length > 0 && (
              <button type="button" className={styles.linkBtn} onClick={onOpenWardrobe}>
                все
              </button>
            )}
          </div>
          {looks.length === 0 ? (
            <p className={styles.muted}>Пока пусто. Образы сохраняются из гардероба.</p>
          ) : (
            <div className={styles.looks}>
              {looks.slice(-4).reverse().map((look) => (
                <button key={look.id} type="button" className={styles.look} onClick={onOpenWardrobe}>
                  <span className={styles.lookThumbs}>
                    {look.itemIds.slice(0, 4).map((id) => {
                      const item = items.find((it) => it.id === id)
                      return <span key={id}>{item && <img src={item.photo} alt="" />}</span>
                    })}
                  </span>
                  <span className={styles.lookName}>{look.name}</span>
                </button>
              ))}
            </div>
          )}

          <nav className={styles.menu} aria-label="Действия">
            <button type="button" className={styles.menuItem} onClick={onAskAssistant}>
              <span className={styles.menuIcon}>
                <SparkleIcon size={18} />
              </span>
              ИИ-стилист
              <ChevronRightIcon />
            </button>
            <button type="button" className={styles.menuItem} onClick={onOpenStore}>
              <span className={styles.menuIcon}>
                <StoreIcon size={18} />
              </span>
              ZM в примерочной
              <ChevronRightIcon />
            </button>
            <button type="button" className={styles.menuItem} onClick={onRefine}>
              <span className={styles.menuIcon}>↻</span>
              Пройти тест заново
              <ChevronRightIcon />
            </button>
          </nav>

          <button type="button" className={styles.logout} onClick={onLogout}>
            {isDemoUser(user) ? 'Выйти из демо' : 'Выйти из аккаунта'}
          </button>
        </section>
      </div>
    </div>
  )
}

export default Profile
