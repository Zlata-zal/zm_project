import { useState } from 'react'
import {
  ArrowRightIcon,
  Button,
  Chip,
  GlassCard,
  SegmentedControl,
  SparkleIcon,
  TabBar,
  type TabKey,
} from '../../shared/ui'
import styles from './UiKitPage.module.scss'

type Season = 'winter' | 'spring' | 'summer' | 'autumn'

const SEASONS: { value: Season; label: string }[] = [
  { value: 'winter', label: 'Зима' },
  { value: 'spring', label: 'Весна' },
  { value: 'summer', label: 'Лето' },
  { value: 'autumn', label: 'Осень' },
]

const SITUATIONS = ['Каждый день', 'Работа', 'Мероприятие', 'Свидание', 'Путешествие']

const SWATCHES = [
  { name: 'Cloud Dancer', hex: '#F0EEE9', note: 'фон' },
  { name: 'Aqua Splash', hex: '#85CED1', note: 'Pantone 2027' },
  { name: 'Аква-стекло', hex: '#A9DEE1', note: 'стекло, чипы' },
  { name: 'Бордо ZM', hex: '#6E1A2D', note: 'действия' },
  { name: 'Графит', hex: '#201A1C', note: 'текст' },
]

/** Витрина компонентов ZM. Открывается в dev-режиме по адресу /ui-kit.html */
export function UiKitPage() {
  const [season, setSeason] = useState<Season>('winter')
  const [situation, setSituation] = useState('Работа')
  const [tab, setTab] = useState<TabKey>('home')

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <span className={styles.logo}>ZM</span>
        <h1 className={styles.title}>Компоненты ZM</h1>
      </header>

      <section className={styles.section}>
        <h2 className={styles.h2}>Палитра</h2>
        <div className={styles.swatches}>
          {SWATCHES.map((s) => (
            <div key={s.hex} className={styles.swatch}>
              <span className={styles.chipColor} style={{ background: s.hex }} />
              <b>{s.name}</b>
              <span>{s.hex} · {s.note}</span>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Кнопки</h2>
        <div className={styles.row}>
          <Button size="lg" iconRight={<ArrowRightIcon />}>Пройти тест</Button>
          <Button variant="glass">Мой гардероб</Button>
          <Button variant="ghost">Позже</Button>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.h2}>Сезон и ситуация</h2>
        <SegmentedControl ariaLabel="Сезон" options={SEASONS} value={season} onChange={setSeason} />
        <div className={styles.scrollRow}>
          {SITUATIONS.map((s) => (
            <Chip key={s} active={s === situation} onClick={() => setSituation(s)}>
              {s}
            </Chip>
          ))}
        </div>
        <div className={styles.row}>
          <Chip tone="aqua">длинные линии</Chip>
          <Chip tone="blush">моё</Chip>
          <Chip tone="glass">тренды весны</Chip>
        </div>
      </section>

      <section className={`${styles.section} ${styles.stage}`}>
        <span className={styles.circle} aria-hidden="true" />
        <GlassCard padding="l" className={styles.look}>
          <span className={styles.lookTitle}>
            {situation} · {SEASONS.find((s) => s.value === season)?.label.toLowerCase()}
          </span>
          <span className={styles.lookText}>Бархатный жакет, шёлковая блузка, ремень на талии</span>
          <Button fullWidth iconRight={<SparkleIcon size={18} />}>Другой образ с ИИ</Button>
        </GlassCard>
        <GlassCard tone="wine" padding="l">
          <span className={styles.eyebrow}>Твой типаж</span>
          <span className={styles.typeName}>Soft Dramatic</span>
        </GlassCard>
      </section>

      <TabBar active={tab} onNavigate={setTab} hideOnDesktop={false} />
    </div>
  )
}
