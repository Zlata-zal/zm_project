import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './IconButton.module.scss'

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Обязательная подпись: у кнопки нет текста */
  label: string
  icon: ReactNode
  tone?: 'glass' | 'surface' | 'wine'
}

/** Круглая кнопка 44×44 с иконкой: «назад», «закрыть», «поделиться» */
export function IconButton({ label, icon, tone = 'glass', className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={[styles.btn, styles[tone], className ?? ''].filter(Boolean).join(' ')}
      {...rest}
    >
      {icon}
    </button>
  )
}
