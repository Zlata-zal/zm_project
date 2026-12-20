import React from 'react'
import type { AuthUser } from '../auth/AuthModal'
import type { Navigate, View } from '../../app/navigation'
import styles from './Header.module.scss'

interface HeaderProps {
  user: AuthUser | null
  activeView: View
  onNavigate: Navigate
}

const LINKS: { view: View; label: string; needsUser?: boolean }[] = [
  { view: 'home', label: 'Главная' },
  { view: 'wardrobe', label: 'Гардероб', needsUser: true },
  { view: 'assistant', label: 'ИИ-стилист' },
  { view: 'articles', label: 'Статьи' },
]

const Header: React.FC<HeaderProps> = ({ user, activeView, onNavigate }) => {
  const initial = (user?.name || user?.email || '?').trim().charAt(0).toUpperCase()
  const isActive = (v: View) => activeView === v || (v === 'articles' && activeView === 'article')

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <button type="button" className={styles.logo} onClick={() => onNavigate('home')} aria-label="ZM, на главную">
          ZM
        </button>

        <nav className={styles.nav} aria-label="Разделы">
          {LINKS.filter((l) => !l.needsUser || user).map((l) => (
            <button
              key={l.view}
              type="button"
              className={isActive(l.view) ? `${styles.link} ${styles.linkActive}` : styles.link}
              aria-current={isActive(l.view) ? 'page' : undefined}
              onClick={() => onNavigate(l.view)}
            >
              {l.label}
            </button>
          ))}
        </nav>

        {user ? (
          <button type="button" className={styles.avatar} onClick={() => onNavigate('profile')} aria-label="Профиль">
            {initial}
          </button>
        ) : (
          <button type="button" className={styles.login} onClick={() => onNavigate('auth')}>
            Войти
          </button>
        )}
      </div>
    </header>
  )
}

export default Header
