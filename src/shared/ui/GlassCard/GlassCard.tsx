import type { HTMLAttributes, ReactNode } from 'react'
import styles from './GlassCard.module.scss'

export type CardTone = 'glass' | 'surface' | 'wine'
export type CardPadding = 's' | 'm' | 'l'

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  tone?: CardTone
  padding?: CardPadding
}

export function GlassCard({ children, tone = 'glass', padding = 'm', className, ...rest }: GlassCardProps) {
  const cls = [styles.card, styles[tone], styles[`pad-${padding}`], className ?? ''].filter(Boolean).join(' ')
  return (
    <div className={cls} {...rest}>
      {children}
    </div>
  )
}
