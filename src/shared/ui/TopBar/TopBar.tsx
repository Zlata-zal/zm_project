import type { ReactNode } from 'react'
import { ArrowLeftIcon } from '../icons'
import { IconButton } from '../IconButton/IconButton'
import styles from './TopBar.module.scss'

export interface TopBarProps {
  onBack?: () => void
  backLabel?: string
  title?: ReactNode
  right?: ReactNode
}

/** Верхняя строка полноэкранных экранов: «назад», заголовок, действие справа */
export function TopBar({ onBack, backLabel = 'Назад', title, right }: TopBarProps) {
  return (
    <div className={styles.bar}>
      {onBack ? <IconButton label={backLabel} icon={<ArrowLeftIcon />} onClick={onBack} /> : <span className={styles.spacer} />}
      {title ? <div className={styles.title}>{title}</div> : <span className={styles.grow} />}
      {right ?? <span className={styles.spacer} />}
    </div>
  )
}
