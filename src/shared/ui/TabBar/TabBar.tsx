import type { ReactNode } from 'react'
import { BookIcon, HangerIcon, HomeIcon, SparkleIcon, UserIcon } from '../icons'
import styles from './TabBar.module.scss'

export type TabKey = 'home' | 'wardrobe' | 'assistant' | 'articles' | 'profile'

interface TabItem {
  key: TabKey
  label: string
  icon: ReactNode
}

const ITEMS: TabItem[] = [
  { key: 'home', label: 'Главная', icon: <HomeIcon size={20} /> },
  { key: 'wardrobe', label: 'Гардероб', icon: <HangerIcon size={20} /> },
  { key: 'assistant', label: 'ИИ-стилист', icon: <SparkleIcon size={24} /> },
  { key: 'articles', label: 'Статьи', icon: <BookIcon size={20} /> },
  { key: 'profile', label: 'Профиль', icon: <UserIcon size={20} /> },
]

export interface TabBarProps {
  active: TabKey
  onNavigate: (to: TabKey) => void
  /** Прятать меню на широких экранах, где у сайта своя шапка */
  hideOnDesktop?: boolean
}

export function TabBar({ active, onNavigate, hideOnDesktop = true }: TabBarProps) {
  return (
    <nav aria-label="Основное меню" className={hideOnDesktop ? `${styles.bar} ${styles.mobileOnly}` : styles.bar}>
      {ITEMS.map((item) => {
        if (item.key === 'assistant') {
          return (
            <button
              key={item.key}
              type="button"
              aria-label={item.label}
              aria-current={active === item.key ? 'page' : undefined}
              className={styles.ai}
              onClick={() => onNavigate(item.key)}
            >
              {item.icon}
            </button>
          )
        }
        const isActive = active === item.key
        return (
          <button
            key={item.key}
            type="button"
            aria-label={item.label}
            aria-current={isActive ? 'page' : undefined}
            className={isActive ? `${styles.tab} ${styles.active}` : styles.tab}
            onClick={() => onNavigate(item.key)}
          >
            {item.icon}
            {isActive ? <span className={styles.label}>{item.label}</span> : null}
          </button>
        )
      })}
    </nav>
  )
}
