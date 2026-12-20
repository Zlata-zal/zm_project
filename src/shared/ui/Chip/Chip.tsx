import type { ReactNode } from 'react'
import styles from './Chip.module.scss'

export type ChipTone = 'default' | 'aqua' | 'blush' | 'glass'

export interface ChipProps {
  children: ReactNode
  /** Выбранный фильтр: тёмная заливка у default, бордо у остальных */
  active?: boolean
  tone?: ChipTone
  icon?: ReactNode
  /** С обработчиком чип становится кнопкой-переключателем */
  onClick?: () => void
  className?: string
}

export function Chip({ children, active = false, tone = 'default', icon, onClick, className }: ChipProps) {
  const cls = [styles.chip, styles[tone], active ? styles.active : '', onClick ? styles.clickable : '', className ?? '']
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {icon ? (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {children}
    </>
  )

  if (onClick) {
    return (
      <button type="button" className={cls} aria-pressed={active} onClick={onClick}>
        {content}
      </button>
    )
  }

  return <span className={cls}>{content}</span>
}
