import React from 'react'
import type { Navigate } from '../../app/navigation'
import styles from './Footer.module.scss'

interface FooterProps {
  onNavigate: Navigate
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.logo}>ZM</span>
          <p className={styles.tagline}>Платформа о стиле, типажах и осознанном гардеробе</p>
        </div>

        <nav className={styles.links} aria-label="Ссылки в подвале">
          <button type="button" onClick={() => onNavigate('test')}>Пройти тест</button>
          <button type="button" onClick={() => onNavigate('articles')}>Статьи</button>
          <button type="button" onClick={() => onNavigate('assistant')}>ИИ-стилист</button>
          <button type="button" onClick={() => onNavigate('store')}>Для магазинов</button>
        </nav>

        <p className={styles.copy}>© 2026 ZM</p>
      </div>
    </footer>
  )
}

export default Footer
